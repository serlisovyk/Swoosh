import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { UserRole } from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import {
  createPromoCodesAnswer,
  createRefusal,
  findPromoCodeRow,
  forgetGuestView,
  installPopoverStubs,
  renderPanel,
  stubPromoCodesApi,
} from '@/tests/utils'

function toInput(page = 1) {
  return { input: { page, pageSize: 20 } }
}

describe('PromoCodeList', () => {
  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('shows what a code holds', async () => {
    const api = stubPromoCodesApi()

    renderPanel('/promo-codes')

    const sale = await findPromoCodeRow('SALE10')
    const old = await findPromoCodeRow('OLD15')

    expect(sale.getByText('10%')).toBeDefined()
    expect(sale.getByText('$100')).toBeDefined()
    expect(sale.getByText(/^Jan 15, 2099/)).toBeDefined()
    expect(sale.getByText('3 of 100')).toBeDefined()
    expect(old.getByText('$15')).toBeDefined()
    expect(old.getByText('0')).toBeDefined()
    expect(api.promoCodes).toHaveBeenCalledWith(toInput())
  })

  test.each([
    ['SALE10', 'Active'],
    ['OLD15', 'Expired'],
    ['SPENT', 'Used up'],
    ['GONE', 'Off'],
  ])('tells the state of %s: %s', async (code, state) => {
    stubPromoCodesApi()

    renderPanel('/promo-codes')

    const row = await findPromoCodeRow(code)

    expect(row.getByText(state)).toBeDefined()
  })

  test('says that there is no code yet', async () => {
    const api = stubPromoCodesApi()
    api.promoCodes.mockReturnValue(createPromoCodesAnswer([]))

    renderPanel('/promo-codes')

    expect(await screen.findByText('No promo codes yet')).toBeDefined()
  })

  test('reads again after a failure', async () => {
    const api = stubPromoCodesApi()
    api.promoCodes.mockReturnValueOnce(createRefusal('INTERNAL'))

    renderPanel('/promo-codes')
    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))

    expect(await findPromoCodeRow('SALE10')).toBeDefined()
  })

  test('opens the last page when the address is past it', async () => {
    const api = stubPromoCodesApi()
    api.promoCodes.mockReturnValue(createPromoCodesAnswer([], 25))

    const { router } = renderPanel('/promo-codes?page=5')

    await waitFor(() => expect(router.state.location.search).toBe('?page=2'))

    expect(api.promoCodes).toHaveBeenCalledWith(toInput(2))
  })

  test('tells a manager that the section is for administrators', async () => {
    const api = stubPromoCodesApi(UserRole.MANAGER)

    renderPanel('/promo-codes')

    expect(
      await screen.findByText('This section is for administrators only.'),
    ).toBeDefined()
    expect(api.getOperationNames()).not.toContain('PromoCodes')
  })

  test('shows a guest the list without the codes', async () => {
    const api = stubPromoCodesApi(null)
    enterGuestView()

    renderPanel('/promo-codes')

    expect(await screen.findAllByText('Hidden')).toHaveLength(4)
    expect(screen.getByText('3 of 100')).toBeDefined()
    expect(screen.queryByText('SALE10')).toBeNull()
    expect(api.getOperationNames()).toContain('GuestPromoCodes')
    expect(api.getOperationNames()).not.toContain('PromoCodes')
  })
})
