import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { enterGuestView } from '@/shared/session'
import {
  createRefusal,
  findPromoCodeRow,
  forgetGuestView,
  installPopoverStubs,
  OFF,
  renderPanel,
  SALE,
  stubPromoCodesApi,
} from '@/tests/utils'

async function findButton(name: string) {
  return screen.findByRole<HTMLButtonElement>('button', { name })
}

describe('Switching a promo code', () => {
  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('switches a code off at once and keeps the focus', async () => {
    const api = stubPromoCodesApi()
    api.change.mockReturnValue({
      data: { setPromoCodeActive: { ...SALE, isActive: false } },
    })

    renderPanel('/promo-codes')
    const button = await findButton('Switch off SALE10')
    button.focus()

    fireEvent.click(button)

    expect(
      await screen.findAllByText('SALE10 is switched off'),
    ).not.toHaveLength(0)

    const row = await findPromoCodeRow('SALE10')

    expect(row.getByText('Off')).toBeDefined()
    expect(document.activeElement).toBe(button)
    expect(button.getAttribute('aria-label')).toBe('Switch on SALE10')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.promoCodes).toHaveBeenCalledTimes(1)
    expect(api.change).toHaveBeenCalledWith('SetPromoCodeActive', {
      id: 'sale10',
      isActive: false,
    })
  })

  test('switches a code on', async () => {
    const api = stubPromoCodesApi()
    api.change.mockReturnValue({
      data: { setPromoCodeActive: { ...OFF, isActive: true } },
    })

    renderPanel('/promo-codes')
    fireEvent.click(await findButton('Switch on GONE'))

    expect(await screen.findAllByText('GONE is switched on')).not.toHaveLength(
      0,
    )
  })

  test('sends once while it is sending', async () => {
    const api = stubPromoCodesApi()
    api.change.mockReturnValue(new Promise(() => {}))

    renderPanel('/promo-codes')
    const button = await findButton('Switch off SALE10')

    fireEvent.click(button)
    fireEvent.click(button)

    await waitFor(() => expect(api.change).toHaveBeenCalledTimes(1))
  })

  test('switches another code while one is being sent', async () => {
    const api = stubPromoCodesApi()
    api.change.mockReturnValue(new Promise(() => {}))

    renderPanel('/promo-codes')
    fireEvent.click(await findButton('Switch off SALE10'))
    fireEvent.click(await findButton('Switch on GONE'))

    await waitFor(() => expect(api.change).toHaveBeenCalledTimes(2))
  })

  test('says that it failed and leaves the list', async () => {
    const api = stubPromoCodesApi()
    api.change.mockReturnValue(createRefusal('INTERNAL'))

    renderPanel('/promo-codes')
    fireEvent.click(await findButton('Switch off SALE10'))

    expect(await screen.findAllByRole('alert')).not.toHaveLength(0)
    expect(await findButton('Switch off SALE10')).toBeDefined()
    expect(api.promoCodes).toHaveBeenCalledTimes(1)
  })

  test('reads the list again when the code is gone', async () => {
    const api = stubPromoCodesApi()
    api.change.mockReturnValue(createRefusal('NOT_FOUND'))

    renderPanel('/promo-codes')
    fireEvent.click(await findButton('Switch off SALE10'))

    await waitFor(() => expect(api.promoCodes).toHaveBeenCalledTimes(2))

    const results = screen.getByRole('region', { name: 'Results' })

    await waitFor(() => expect(document.activeElement).toBe(results))
  })

  test('lets a guest switch nothing', async () => {
    const api = stubPromoCodesApi(null)
    enterGuestView()

    renderPanel('/promo-codes')
    const buttons = await screen.findAllByRole<HTMLButtonElement>('button', {
      name: /^Switch (off|on) promo code$/,
    })

    expect(buttons).toHaveLength(4)
    expect(buttons.every((button) => button.disabled)).toBe(true)
    expect(api.getOperationNames()).not.toContain('SetPromoCodeActive')
  })
})
