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
  stubCustomersApi,
} from '@/tests/utils'

async function findMenu() {
  return within(await screen.findByRole('navigation', { name: 'Sections' }))
}

describe('createRoutes for the section of customers', () => {
  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('opens it to an administrator from the menu', async () => {
    stubCustomersApi()

    renderPanel('/customers')

    const menu = await findMenu()

    expect(
      menu.getByRole('link', { name: 'Customers' }).getAttribute('href'),
    ).toBe('/customers')
    expect(
      await screen.findByRole('table', { name: 'Customers' }),
    ).toBeDefined()
  })

  test.each(['/customers', '/customers/anna'])(
    'closes %s to a manager without a request',
    async (address) => {
      const api = stubCustomersApi(UserRole.MANAGER)

      renderPanel(address)

      expect(
        await screen.findByText('This section is for administrators only.'),
      ).toBeDefined()
      expect((await findMenu()).queryByText('Customers')).toBeNull()
      expect(api.getOperationNames()).toEqual(['CurrentUser'])
    },
  )

  test.each(['/customers', '/customers/anna'])(
    'closes %s to a guest without a request',
    async (address) => {
      const api = stubCustomersApi(null)

      enterGuestView()
      renderPanel(address)

      expect(
        await screen.findByText('This section is for the staff only.'),
      ).toBeDefined()
      expect((await findMenu()).queryByText('Customers')).toBeNull()
      expect(api.getOperationNames()).toEqual(['CurrentUser'])
    },
  )
})
