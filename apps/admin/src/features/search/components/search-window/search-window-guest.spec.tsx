import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, screen, within } from '@testing-library/react'
import { mockTurnstile } from '@/tests/utils/turnstile.utils'

mockTurnstile()

const { enterGuestView } = await import('@/shared/session')
const {
  createGuestOrder,
  createProduct,
  forgetGuestView,
  installDialogStubs,
  installPopoverStubs,
  openSearch,
  renderPanel,
  stubGuestApi,
  typeSearch,
} = await import('@/tests/utils')

function createGuestSearchAnswer() {
  const orders = {
    __typename: 'GuestOrdersPage',
    total: 1,
    items: [createGuestOrder()],
  }
  const products = {
    __typename: 'ProductsPage',
    total: 1,
    items: [createProduct()],
  }

  const guestSearch = { __typename: 'GuestSearch', orders, products }

  return { data: { guestSearch } }
}

describe('SearchWindow of a guest', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    await forgetGuestView()
    jest.restoreAllMocks()
  })

  test('looks for orders by number and products, without buyers', async () => {
    const api = stubGuestApi()
    const answer = api.answer.getMockImplementation()

    api.answer.mockImplementation((operationName, variables) => {
      if (operationName === 'GuestSearch') return createGuestSearchAnswer()

      return answer?.(operationName, variables) ?? new Error('No answer')
    })
    enterGuestView()

    renderPanel('/orders')

    const field = await openSearch()

    expect(field.getAttribute('placeholder')).toBe(
      'Order number or product name',
    )
    expect(
      within(screen.getByRole('dialog')).getAllByRole('status')[0]?.textContent,
    ).toBe(
      'Type at least 2 characters. Orders are found by their number, products by name.',
    )

    typeSearch(field, '10214')

    const order = await screen.findByRole('option', { name: /Order 10214/ })

    expect(order.textContent).toMatch(/^Order 10214Processing · \$139 · Dec/)
    expect(
      within(screen.getByRole('listbox', { name: 'Results' })).getAllByRole(
        'option',
      ),
    ).toHaveLength(2)
    expect(api.getOperationNames()).not.toContain('AdminSearch')
  })
})
