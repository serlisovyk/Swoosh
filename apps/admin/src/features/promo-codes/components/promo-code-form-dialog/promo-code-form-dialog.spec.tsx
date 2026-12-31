import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, screen, within } from '@testing-library/react'
import { enterGuestView } from '@/shared/session'
import {
  createPromoCode,
  createRefusal,
  findPromoCodeRow,
  forgetGuestView,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  SALE,
  stubPromoCodesApi,
} from '@/tests/utils'

const PASSED = 'This moment has passed: the code will not work.'

const KEPT = 'Placed orders keep their discount.'

async function openForm(button: string) {
  await findPromoCodeRow('SALE10')

  fireEvent.click(screen.getByRole('button', { name: button }))

  const dialog = within(screen.getByRole('dialog'))

  function getInput(label: RegExp) {
    return dialog.getByLabelText<HTMLInputElement>(label)
  }

  function type(label: RegExp, value: string) {
    fireEvent.change(getInput(label), { target: { value } })
  }

  function press(name: string) {
    fireEvent.click(dialog.getByRole('button', { name }))
  }

  return { dialog, getInput, type, press }
}

describe('PromoCodeFormDialog', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('creates a code of a percent without limits', async () => {
    const api = stubPromoCodesApi()
    api.change.mockReturnValue({
      data: { createPromoCode: createPromoCode('SPRING') },
    })

    renderPanel('/promo-codes')
    const { getInput, type, press } = await openForm('New promo code')

    expect(getInput(/^Switched on/).checked).toBe(true)

    type(/^Code/, 'spring')
    type(/^Percent off/, '10')
    press('Create')

    expect(await screen.findAllByText('Promo code created')).not.toHaveLength(0)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.promoCodes).toHaveBeenCalledTimes(2)
    expect(api.change).toHaveBeenCalledWith('CreatePromoCode', {
      input: {
        code: 'spring',
        percent: 10,
        amount: null,
        minimumSum: null,
        expiresAt: null,
        maxUses: null,
        isActive: true,
      },
    })
  })

  test('creates a code of an amount with every limit', async () => {
    const api = stubPromoCodesApi()
    api.change.mockReturnValue({
      data: { createPromoCode: createPromoCode('SPRING') },
    })

    renderPanel('/promo-codes')
    const { dialog, type, press } = await openForm('New promo code')
    type(/^Code/, 'SPRING')
    fireEvent.click(dialog.getByRole('radio', { name: 'Amount, $' }))
    type(/^Amount off/, '15.50')
    type(/^Minimum sum/, '100')
    type(/^Ends/, '2099-01-15T18:00')
    type(/^How many uses/, '100')
    press('Create')

    expect(await screen.findAllByText('Promo code created')).not.toHaveLength(0)
    expect(api.change).toHaveBeenCalledWith('CreatePromoCode', {
      input: {
        code: 'SPRING',
        percent: null,
        amount: 1550,
        minimumSum: 10_000,
        expiresAt: new Date(2099, 0, 15, 18).toISOString(),
        maxUses: 100,
        isActive: true,
      },
    })
  })

  test('opens the first page after a creation', async () => {
    const api = stubPromoCodesApi()
    api.change.mockReturnValue({
      data: { createPromoCode: createPromoCode('SPRING') },
    })
    api.promoCodes.mockReturnValue({
      data: { promoCodes: { total: 25, items: [SALE] } },
    })

    const { router } = renderPanel('/promo-codes?page=2')
    const { type, press } = await openForm('New promo code')
    type(/^Code/, 'SPRING')
    type(/^Percent off/, '10')
    press('Create')

    expect(await screen.findAllByText('Promo code created')).not.toHaveLength(0)
    expect(router.state.location.search).toBe('')
  })

  test.each([
    [/^Percent off/, '', 'Enter a percent.'],
    [/^Percent off/, '101', 'Enter a whole number from 1 to 100.'],
    [/^Percent off/, '1.5', 'Enter a whole number from 1 to 100.'],
    [/^Code/, 'A'.repeat(31), 'A code has up to 30 characters.'],
    [
      /^Minimum sum/,
      '0',
      'Enter dollars from 0.01 to 1000000, for example 15 or 15.50.',
    ],
    [/^How many uses/, '0', 'Enter a whole number from 1 to 1000000.'],
  ])('refuses a wrong %s before it is sent', async (label, value, message) => {
    const api = stubPromoCodesApi()

    renderPanel('/promo-codes')
    const { dialog, type, press } = await openForm('New promo code')
    type(/^Code/, 'SPRING')
    type(/^Percent off/, '10')
    type(label, value)
    press('Create')

    expect(await dialog.findByText(message)).toBeDefined()
    expect(api.change).not.toHaveBeenCalled()
  })

  test('fills the form with what a code holds', async () => {
    stubPromoCodesApi()

    renderPanel('/promo-codes')
    const { getInput } = await openForm('Edit SALE10')

    expect(getInput(/^Code/).value).toBe('SALE10')
    expect(getInput(/^Percent off/).value).toBe('10')
    expect(getInput(/^Minimum sum/).value).toBe('100')
    expect(getInput(/^How many uses/).value).toBe('100')
    expect(getInput(/^Ends/).value).toMatch(/^2099-01-1\dT\d\d:\d\d$/)
  })

  test('sends back an end that nobody touched with its seconds', async () => {
    const api = stubPromoCodesApi()
    api.change.mockReturnValue({ data: { updatePromoCode: SALE } })

    renderPanel('/promo-codes')
    const { press } = await openForm('Edit SALE10')
    press('Save')

    expect(await screen.findAllByText('Promo code saved')).not.toHaveLength(0)
    expect(api.change).toHaveBeenCalledWith('UpdatePromoCode', {
      id: 'sale10',
      input: {
        code: 'SALE10',
        percent: 10,
        amount: null,
        minimumSum: 10_000,
        expiresAt: '2099-01-15T18:00:15.000Z',
        maxUses: 100,
        isActive: true,
      },
    })
  })

  test('says when the code ends and warns of a moment that passed', async () => {
    stubPromoCodesApi()

    renderPanel('/promo-codes')
    const { dialog, type } = await openForm('New promo code')
    type(/^Ends/, '2099-01-15T18:00')

    expect(
      dialog.getByText(/^Ends on January 15, 2099 at 6:00\sPM, your time\.$/),
    ).toBeDefined()

    type(/^Ends/, '2020-01-15T18:00')

    expect(dialog.getByText(PASSED)).toBeDefined()
    expect(dialog.queryByText(/your time/)).toBeNull()
  })

  test('warns that buyers lose the old code', async () => {
    stubPromoCodesApi()
    const warning = 'Buyers can no longer use SALE10.'

    renderPanel('/promo-codes')
    const { dialog, type } = await openForm('Edit SALE10')
    type(/^Code/, ' sale10 ')

    expect(dialog.queryByText(warning)).toBeNull()

    type(/^Code/, 'SALE15')

    expect(dialog.getByText(warning)).toBeDefined()
  })

  test('warns of a limit that is already reached', async () => {
    stubPromoCodesApi()
    const warning = 'Used 3 times already: the code will not work.'

    renderPanel('/promo-codes')
    const { dialog, type } = await openForm('Edit SALE10')

    expect(dialog.queryByText(warning)).toBeNull()

    type(/^How many uses/, '3')

    expect(dialog.getByText(warning)).toBeDefined()
    expect(dialog.getByText(KEPT)).toBeDefined()
  })

  test('says nothing of a limit that is not a number of uses', async () => {
    stubPromoCodesApi()

    renderPanel('/promo-codes')
    const { dialog, type } = await openForm('Edit SALE10')
    type(/^How many uses/, '-1')

    expect(dialog.queryByText(/the code will not work/)).toBeNull()
  })

  test('says nothing of orders for a code that was not used', async () => {
    stubPromoCodesApi()

    renderPanel('/promo-codes')
    const { dialog } = await openForm('New promo code')

    expect(dialog.queryByText(KEPT)).toBeNull()
  })

  test('shows a taken code at its field', async () => {
    const api = stubPromoCodesApi()
    api.change.mockReturnValue(
      createRefusal('VALIDATION_FAILED', { code: 'TAKEN' }),
    )

    renderPanel('/promo-codes')
    const { dialog, type, press } = await openForm('New promo code')
    type(/^Code/, 'SALE10')
    type(/^Percent off/, '10')
    press('Create')

    expect(await dialog.findByText('This code already exists')).toBeDefined()
  })

  test('shows any other failure above the button', async () => {
    const api = stubPromoCodesApi()
    api.change.mockReturnValue(createRefusal('INTERNAL'))

    renderPanel('/promo-codes')
    const { dialog, type, press } = await openForm('New promo code')
    type(/^Code/, 'SPRING')
    type(/^Percent off/, '10')
    press('Create')

    expect(await dialog.findByRole('alert')).toBeDefined()
    expect(screen.getByRole('dialog')).toBeDefined()
  })

  test('reads the list again when the code is gone', async () => {
    const api = stubPromoCodesApi()
    api.change.mockReturnValue(createRefusal('NOT_FOUND'))

    renderPanel('/promo-codes')
    const { dialog, press } = await openForm('Edit SALE10')
    press('Save')

    expect(await dialog.findByRole('alert')).toBeDefined()
    expect(api.promoCodes).toHaveBeenCalledTimes(2)
  })

  test('lets a guest open no form', async () => {
    stubPromoCodesApi(null)
    enterGuestView()

    renderPanel('/promo-codes')

    const create = await screen.findByRole<HTMLButtonElement>('button', {
      name: 'New promo code',
    })
    const edit = await screen.findAllByRole<HTMLButtonElement>('button', {
      name: 'Edit promo code',
    })

    expect(create.disabled).toBe(true)
    expect(edit.every((button) => button.disabled)).toBe(true)
  })
})
