import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, screen, within } from '@testing-library/react'
import { UserRole } from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import {
  forgetGuestView,
  installPopoverStubs,
  renderPanel,
  stubSubscribersApi,
} from '@/tests/utils'

async function findMenu() {
  return within(await screen.findByRole('navigation', { name: 'Sections' }))
}

describe('createRoutes for the section of subscribers', () => {
  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('opens it to an administrator from the menu', async () => {
    stubSubscribersApi()

    renderPanel('/subscribers')

    const menu = await findMenu()

    expect(
      menu.getByRole('link', { name: 'Subscribers' }).getAttribute('href'),
    ).toBe('/subscribers')
    expect(
      await screen.findByRole('table', { name: 'Subscribers' }),
    ).toBeDefined()
  })

  test('closes it to a manager without a request', async () => {
    const api = stubSubscribersApi(UserRole.MANAGER)

    renderPanel('/subscribers')

    expect(
      await screen.findByText('This section is for administrators only.'),
    ).toBeDefined()
    expect((await findMenu()).queryByText('Subscribers')).toBeNull()
    expect(api.getOperationNames()).toEqual(['CurrentUser'])
  })

  test('closes it to a guest without a request', async () => {
    const api = stubSubscribersApi(null)

    enterGuestView()
    renderPanel('/subscribers')

    expect(
      await screen.findByText('This section is for the staff only.'),
    ).toBeDefined()
    expect((await findMenu()).queryByText('Subscribers')).toBeNull()
    expect(api.getOperationNames()).toEqual(['CurrentUser'])
  })
})
