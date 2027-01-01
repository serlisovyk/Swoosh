import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, screen, within } from '@testing-library/react'
import { UserRole } from '@/shared/graphql/generated'
import {
  createCustomerAnswer,
  createRefusal,
  findRow,
  installPopoverStubs,
  renderPanel,
  stubCustomersApi,
} from '@/tests/utils'

function findHeading(name: string) {
  return screen.findByRole('heading', { level: 1, name })
}

function getSection(name: string) {
  return within(screen.getByRole('region', { name }))
}

function getNumbers() {
  const section = getSection('Purchases')
  const terms = section.getAllByRole('term')
  const values = section.getAllByRole('definition')

  return terms.map((term, index) => [
    term.textContent,
    values[index]?.textContent,
  ])
}

async function openCustomer(overrides: Record<string, unknown> = {}) {
  const api = stubCustomersApi()

  api.customer.mockReturnValue(createCustomerAnswer(overrides))
  renderPanel('/customers/anna')

  await screen.findByRole('region', { name: 'Purchases' })

  return api
}

describe('CustomerView', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('shows who the buyer is and what they spent', async () => {
    const api = await openCustomer()

    const contacts = getSection('Contacts')

    expect(await findHeading('Anna Smith')).toBeDefined()
    expect(
      contacts
        .getByRole('link', { name: 'anna@example.com' })
        .getAttribute('href'),
    ).toBe('mailto:anna@example.com')
    expect(
      contacts.getByRole('link', { name: '5550100' }).getAttribute('href'),
    ).toBe('tel:5550100')
    expect(
      contacts.getByText(/^Email confirmed: Nov 3, 2026, 10:00\sAM$/),
    ).toBeDefined()
    expect(
      contacts.getByText(/^Registered: Nov 2, 2026, 9:15\sAM$/),
    ).toBeDefined()
    expect(contacts.queryByText(/^Works in the shop/)).toBeNull()
    expect(getNumbers()).toEqual([
      ['Orders', '3'],
      ['Total spent', '$278'],
    ])
    expect(screen.queryByText(/not in the total/)).toBeNull()
    expect(screen.queryByText(/without signing in/)).toBeNull()
    expect(api.customer).toHaveBeenCalledWith({ id: 'anna' })
  })

  test('goes by the email without a name and a phone', async () => {
    await openCustomer({ name: null, phone: null, emailConfirmedAt: null })

    const contacts = getSection('Contacts')

    expect(await findHeading('anna@example.com')).toBeDefined()
    expect(contacts.getAllByRole('link')).toHaveLength(1)
    expect(contacts.getByText('Email not confirmed')).toBeDefined()
    expect(
      getSection('Purchases').getByText(
        'Orders placed without signing in are not shown until the email is confirmed.',
      ),
    ).toBeDefined()
  })

  test.each([
    [1, '1 order is not in the total: cancelled, or the money was returned.'],
    [2, '2 orders are not in the total: cancelled, or the money was returned.'],
  ])('says that %i is left out of the sum', async (count, line) => {
    await openCustomer({ leftOutOrderCount: count })

    expect(getSection('Purchases').getByText(line)).toBeDefined()
  })

  test('says that a person works in the shop', async () => {
    await openCustomer({ role: UserRole.MANAGER })

    expect(
      getSection('Contacts').getByText('Works in the shop: Manager'),
    ).toBeDefined()
  })

  test('leads back to the list with its search', async () => {
    stubCustomersApi()

    const { router } = renderPanel('/customers?search=ann')

    fireEvent.click(
      within(await findRow('Anna Smith')).getByRole('link', {
        name: 'Anna Smith',
      }),
    )

    await findHeading('Anna Smith')
    fireEvent.click(screen.getByRole('link', { name: 'Back to customers' }))

    await findRow('Anna Smith')

    expect(router.state.location.pathname).toBe('/customers')
    expect(router.state.location.search).toBe('?search=ann')
  })

  test('says that it failed and asks again', async () => {
    const api = stubCustomersApi()

    api.customer.mockReturnValue(createRefusal('TOO_MANY_REQUESTS'))

    renderPanel('/customers/anna')

    const retry = await screen.findByRole('button', { name: 'Try again' })

    api.customer.mockReturnValue(createCustomerAnswer())
    fireEvent.click(retry)

    expect(await findHeading('Anna Smith')).toBeDefined()
  })

  test('says that there is no such customer', async () => {
    const api = stubCustomersApi()

    api.customer.mockReturnValue(createRefusal('NOT_FOUND'))

    renderPanel('/customers/nobody')

    expect(await findHeading('Customer not found')).toBeDefined()
    expect(
      screen
        .getByRole('link', { name: 'Go to customers' })
        .getAttribute('href'),
    ).toBe('/customers')
  })
})
