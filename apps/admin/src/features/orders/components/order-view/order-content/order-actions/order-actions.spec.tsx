import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import {
  API_FAILURE_CODE,
  CANCELLATION_REASON_MAX_LENGTH,
  FIELD_ERROR_CODE,
} from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import {
  DeliveryMethod,
  OrderStatus,
  PaymentStatus,
  UserRole,
} from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import type { ApiAnswer } from '@/tests/types'
import {
  ACTION_BUTTON_NAMES,
  CASH_ORDER,
  confirmDialog,
  createOrderAnswer,
  createOrderChangeAnswer,
  createRefusal,
  forgetGuestView,
  getActionButtonNames,
  getDialog,
  installDialogStubs,
  installPopoverStubs,
  openOrderPage,
  pressButton,
  renderPanel,
  STALE_ORDER_MESSAGE,
  stubGuestApi,
} from '@/tests/utils'

describe('OrderActions', () => {
  beforeAll(installPopoverStubs)

  beforeAll(installDialogStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test.each([
    [CASH_ORDER, UserRole.ADMIN, ['Mark as sent', 'Complete', 'Cancel']],
    [
      { paymentStatus: PaymentStatus.PAID },
      UserRole.ADMIN,
      ['Mark as sent', 'Complete', 'Refund'],
    ],
    [
      { paymentStatus: PaymentStatus.PAID },
      UserRole.MANAGER,
      ['Mark as sent', 'Complete'],
    ],
    [
      { ...CASH_ORDER, deliveryMethod: DeliveryMethod.PICKUP },
      UserRole.MANAGER,
      ['Ready for pickup', 'Complete', 'Cancel'],
    ],
    [{ paymentStatus: PaymentStatus.UNPAID }, UserRole.MANAGER, ['Cancel']],
    [
      { ...CASH_ORDER, status: OrderStatus.SENT },
      UserRole.MANAGER,
      ['Complete', 'Cancel'],
    ],
    [{ ...CASH_ORDER, status: OrderStatus.COMPLETED }, UserRole.ADMIN, []],
  ])('offers for %j to the %s: %j', async (overrides, role, names) => {
    await openOrderPage(overrides, role)

    expect(getActionButtonNames()).toEqual(names)
  })

  test('opens the print window, also for a finished order', async () => {
    const print = jest.spyOn(window, 'print').mockImplementation(() => {})
    await openOrderPage({ status: OrderStatus.COMPLETED })

    pressButton('Print')

    expect(print).toHaveBeenCalledTimes(1)
  })

  test('completes an order after a confirmation', async () => {
    const success = jest.spyOn(toast, 'success')
    const api = await openOrderPage()
    api.changeStatus.mockReturnValue(
      createOrderChangeAnswer('changeOrderStatus', {}),
    )

    pressButton('Complete')

    const dialog = getDialog('Complete order 10214?')

    expect(within(dialog).getByText(/gets a letter/)).toBeDefined()
    expect(within(dialog).getByText('This can not be undone.')).toBeDefined()
    expect(within(dialog).queryByRole('textbox')).toBeNull()
    expect(api.changeStatus).not.toHaveBeenCalled()

    confirmDialog(dialog, 'Complete order')

    await waitFor(() =>
      expect(success).toHaveBeenCalledWith('The order is completed'),
    )

    expect(api.changeStatus).toHaveBeenCalledWith({
      id: 'order-10214',
      input: { status: OrderStatus.COMPLETED, reason: null },
    })
    expect(await screen.findByText('Completed')).toBeDefined()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(getActionButtonNames()).toEqual([])
    expect(document.activeElement?.textContent).toContain('Completed')
  })

  test('cancels an order with a reason', async () => {
    const api = await openOrderPage()
    api.changeStatus.mockReturnValue(
      createOrderChangeAnswer('changeOrderStatus', {
        status: OrderStatus.CANCELLED,
      }),
    )

    pressButton('Cancel')

    const dialog = getDialog('Cancel order 10214?')
    const reason = within(dialog).getByRole<HTMLTextAreaElement>('textbox', {
      name: 'Reason of the cancellation',
    })

    expect(reason.maxLength).toBe(CANCELLATION_REASON_MAX_LENGTH)
    expect(within(dialog).getByText(/back in stock/)).toBeDefined()

    fireEvent.change(reason, { target: { value: '  Out of stock ' } })
    confirmDialog(dialog, 'Cancel order')

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    expect(api.changeStatus).toHaveBeenCalledWith({
      id: 'order-10214',
      input: { status: OrderStatus.CANCELLED, reason: 'Out of stock' },
    })
  })

  test('changes nothing on the way back, and forgets the reason', async () => {
    const api = await openOrderPage()

    pressButton('Cancel')
    fireEvent.change(screen.getByRole('textbox', { name: /Reason/ }), {
      target: { value: 'Mistake' },
    })
    confirmDialog(getDialog('Cancel order 10214?'), 'Go back')

    expect(screen.queryByRole('dialog')).toBeNull()

    pressButton('Cancel')

    expect(
      screen.getByRole<HTMLTextAreaElement>('textbox', { name: /Reason/ })
        .value,
    ).toBe('')
    expect(api.changeStatus).not.toHaveBeenCalled()
  })

  test.each([
    [OrderStatus.PROCESSING, /the order is cancelled/, true],
    [OrderStatus.COMPLETED, /status and the stock stay/, false],
  ])(
    'returns the money of a %s order',
    async (status, warning, isCancellation) => {
      const api = await openOrderPage({
        status,
        paymentStatus: PaymentStatus.PAID,
      })
      api.refund.mockReturnValue(
        createOrderChangeAnswer('refundOrder', {
          status: isCancellation ? OrderStatus.CANCELLED : status,
          paymentStatus: PaymentStatus.REFUNDING,
        }),
      )

      pressButton('Refund')

      const dialog = getDialog('Refund order 10214?')

      expect(within(dialog).getByText(warning)).toBeDefined()
      expect(within(dialog).getByText(/\$139/)).toBeDefined()
      expect(Boolean(within(dialog).queryByRole('textbox'))).toBe(
        isCancellation,
      )

      confirmDialog(dialog, 'Refund money')

      expect(await screen.findByText('Refunding')).toBeDefined()
      expect(api.refund).toHaveBeenCalledWith({
        id: 'order-10214',
        input: { reason: null },
      })
    },
  )

  test('asks again for a return that is on its way', async () => {
    await openOrderPage({
      status: OrderStatus.CANCELLED,
      paymentStatus: PaymentStatus.REFUNDING,
    })

    pressButton('Refund')

    expect(screen.getByText(/not returned twice/)).toBeDefined()
  })

  test('sends once while the answer is awaited, and stays open', async () => {
    const pending = Promise.withResolvers<ApiAnswer>()
    const api = await openOrderPage()
    api.changeStatus.mockReturnValue(pending.promise)

    pressButton('Complete')

    const dialog = getDialog('Complete order 10214?')

    confirmDialog(dialog, 'Complete order')
    confirmDialog(dialog, 'Complete order')
    confirmDialog(dialog, 'Go back')

    expect(getDialog('Complete order 10214?')).toBe(dialog)

    pending.resolve(createOrderChangeAnswer('changeOrderStatus', {}))

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    expect(api.changeStatus).toHaveBeenCalledTimes(1)
  })

  test.each([
    [
      'the order has changed',
      {
        errors: [
          {
            message: 'Refused',
            extensions: {
              code: API_FAILURE_CODE.VALIDATION_FAILED,
              fields: { status: FIELD_ERROR_CODE.INVALID },
            },
          },
        ],
      },
      STALE_ORDER_MESSAGE,
    ],
    [
      'nothing to return',
      createRefusal(API_FAILURE_CODE.CONFLICT),
      STALE_ORDER_MESSAGE,
    ],
    [
      'no network',
      new Error('Network is down'),
      'The shop cannot be reached. Check the connection and retry.',
    ],
  ])('says why and reads the order anew: %s', async (_, refusal, message) => {
    const error = jest.spyOn(toast, 'error')
    const api = await openOrderPage()
    api.changeStatus.mockReturnValue(refusal)
    api.order.mockReturnValue(
      createOrderAnswer({ ...CASH_ORDER, status: OrderStatus.COMPLETED }),
    )

    pressButton('Cancel')
    confirmDialog(getDialog('Cancel order 10214?'), 'Cancel order')

    await waitFor(() => expect(error).toHaveBeenCalledWith(message))

    expect(await screen.findByText('Completed')).toBeDefined()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(getActionButtonNames()).toEqual([])
  })

  test('shows a guest the buttons, turned off with the reason', async () => {
    enterGuestView()
    stubGuestApi()

    renderPanel('/orders/order-10214')
    await screen.findByRole('heading', { level: 1, name: 'Order 10214' })

    const buttons = screen.getAllByRole<HTMLButtonElement>('button', {
      name: ACTION_BUTTON_NAMES,
      description: 'A guest can not change an order.',
    })

    expect(
      buttons.map((button) => [button.textContent, button.disabled]),
    ).toEqual([
      ['Mark as sent', true],
      ['Complete', true],
      ['Refund', true],
    ])
    expect(screen.getByText('A guest can not change an order.')).toBeDefined()
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Print' }).disabled,
    ).toBe(false)
  })
})
