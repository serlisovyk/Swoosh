import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, screen } from '@testing-library/react'
import { UserRole } from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import {
  createRefusal,
  findBlock,
  forgetGuestView,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubShopDetailsApi,
} from '@/tests/utils'

describe('ShopDetailsSection', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('reads everything by one request and says when the site shows it', async () => {
    const api = stubShopDetailsApi()

    renderPanel('/shop-details')
    await findBlock('Contacts')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Shop details' }),
    ).toBeDefined()
    expect(
      screen.getByText(
        'Changes show on the site within a few minutes. Orders already placed stay as they are.',
      ),
    ).toBeDefined()
    expect(api.getOperationNames()).toEqual(['CurrentUser', 'ShopDetails'])
  })

  test('shows one failure and reads again', async () => {
    const api = stubShopDetailsApi()
    api.details.mockReturnValueOnce(createRefusal('INTERNAL'))

    renderPanel('/shop-details')
    const retry = await screen.findByRole('button', { name: 'Try again' })

    expect(screen.queryByRole('region', { name: 'Contacts' })).toBeNull()

    fireEvent.click(retry)

    expect(await findBlock('Contacts')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull()
  })

  test('is for administrators only, and asks nothing for a manager', async () => {
    const api = stubShopDetailsApi(UserRole.MANAGER)

    renderPanel('/shop-details')

    expect(
      await screen.findByText('This section is for administrators only.'),
    ).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Shop details' })).toBeNull()
    expect(api.getOperationNames()).toEqual(['CurrentUser'])
  })

  test('shows a guest everything with the fields and buttons off', async () => {
    stubShopDetailsApi(null)
    enterGuestView()

    renderPanel('/shop-details')
    const contacts = await findBlock('Contacts')

    expect(screen.getByText('A guest can not change the shop.')).toBeDefined()
    expect(screen.getByRole('link', { name: 'Shop details' })).toBeDefined()
    expect(
      contacts.getByRole<HTMLInputElement>('textbox', { name: /Phone/ })
        .disabled,
    ).toBe(true)
    expect(
      contacts.getByRole<HTMLButtonElement>('button', {
        name: 'Save contacts',
      }).disabled,
    ).toBe(true)
  })
})
