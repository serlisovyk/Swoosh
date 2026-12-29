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
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  UserRole,
} from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import type { ApiAnswer, OrderOverrides } from '@/tests/types'
import {
  createOrderAnswer,
  createRefusal,
  forgetGuestView,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubGuestApi,
  stubOrderApi,
} from '@/tests/utils'

const STALE_MESSAGE =
  'The order has changed meanwhile, so nothing was done. Check it and try again.'

const CASH_ORDER = { paymentMethod: PaymentMethod.CASH, paymentStatus: null }

function createChangeAnswer(operation: string, overrides: OrderOverrides) {
  const order = {
    __typename: 'AdminOrder',
    id: 'order-10214',
    status: OrderStatus.COMPLETED,
    statusChangedAt: new Date('2026-12-28T14:10:00').toISOString(),
    statusChangedBy: null,
    paymentStatus: null,
    ...overrides,
  }

  return { data: { [operation]: order } }
}

async function openOrder(
  overrides: OrderOverrides = CASH_ORDER,
  role: UserRole = UserRole.ADMIN,
) {
  const api = stubOrderApi(createOrderAnswer(overrides), role)
  renderPanel('/orders/order-10214')

  await screen.findByRole('heading', { level: 1, name: 'Order 10214' })

  return api
}

function getButtonNames() {
  return screen
    .queryAllByRole('button', { name: /^(Complete|Cancel|Refund)$/ })
    .map((button) => button.textContent)
}

function press(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}

function getDialog(name: string) {
  return screen.getByRole('dialog', { name })
}

function confirm(dialog: HTMLElement, name: string) {
  fireEvent.click(within(dialog).getByRole('button', { name }))
}

describe('OrderActions', () => {
  beforeAll(installPopoverStubs)

  beforeAll(installDialogStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test.each([
    [CASH_ORDER, UserRole.ADMIN, ['Complete', 'Cancel']],
    [
      { paymentStatus: PaymentStatus.PAID },
      UserRole.ADMIN,
      ['Complete', 'Refund'],
    ],
    [{ paymentStatus: PaymentStatus.PAID }, UserRole.MANAGER, ['Complete']],
    [{ paymentStatus: PaymentStatus.UNPAID }, UserRole.MANAGER, ['Cancel']],
    [
      { ...CASH_ORDER, status: OrderStatus.SENT },
      UserRole.MANAGER,
      ['Complete', 'Cancel'],
    ],
    [{ ...CASH_ORDER, status: OrderStatus.COMPLETED }, UserRole.ADMIN, []],
  ])('offers for %j to the %s: %j', async (overrides, role, names) => {
    await openOrder(overrides, role)

    expect(getButtonNames()).toEqual(names)
  })

  test('completes an order after a confirmation', async () => {
    const success = jest.spyOn(toast, 'success')
    const api = await openOrder()
    api.changeStatus.mockReturnValue(
      createChangeAnswer('changeOrderStatus', {}),
    )

    press('Complete')

    const dialog = getDialog('Complete order 10214?')

    expect(within(dialog).getByText(/gets a letter/)).toBeDefined()
    expect(within(dialog).getByText('This can not be undone.')).toBeDefined()
    expect(within(dialog).queryByRole('textbox')).toBeNull()
    expect(api.changeStatus).not.toHaveBeenCalled()

    confirm(dialog, 'Complete order')

    await waitFor(() =>
      expect(success).toHaveBeenCalledWith('The order is completed'),
    )

    expect(api.changeStatus).toHaveBeenCalledWith({
      id: 'order-10214',
      input: { status: OrderStatus.COMPLETED, reason: null },
    })
    expect(await screen.findByText('Completed')).toBeDefined()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(getButtonNames()).toEqual([])
    expect(document.activeElement?.textContent).toContain('Completed')
  })

  test('cancels an order with a reason', async () => {
    const api = await openOrder()
    api.changeStatus.mockReturnValue(
      createChangeAnswer('changeOrderStatus', {
        status: OrderStatus.CANCELLED,
      }),
    )

    press('Cancel')

    const dialog = getDialog('Cancel order 10214?')
    const reason = within(dialog).getByRole<HTMLTextAreaElement>('textbox', {
      name: 'Reason of the cancellation',
    })

    expect(reason.maxLength).toBe(CANCELLATION_REASON_MAX_LENGTH)
    expect(within(dialog).getByText(/back in stock/)).toBeDefined()

    fireEvent.change(reason, { target: { value: '  Out of stock ' } })
    confirm(dialog, 'Cancel order')

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    expect(api.changeStatus).toHaveBeenCalledWith({
      id: 'order-10214',
      input: { status: OrderStatus.CANCELLED, reason: 'Out of stock' },
    })
  })

  test('changes nothing on the way back, and forgets the reason', async () => {
    const api = await openOrder()

    press('Cancel')
    fireEvent.change(screen.getByRole('textbox', { name: /Reason/ }), {
      target: { value: 'Mistake' },
    })
    confirm(getDialog('Cancel order 10214?'), 'Go back')

    expect(screen.queryByRole('dialog')).toBeNull()

    press('Cancel')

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
      const api = await openOrder({ status, paymentStatus: PaymentStatus.PAID })
      api.refund.mockReturnValue(
        createChangeAnswer('refundOrder', {
          status: isCancellation ? OrderStatus.CANCELLED : status,
          paymentStatus: PaymentStatus.REFUNDING,
        }),
      )

      press('Refund')

      const dialog = getDialog('Refund order 10214?')

      expect(within(dialog).getByText(warning)).toBeDefined()
      expect(within(dialog).getByText(/\$139/)).toBeDefined()
      expect(Boolean(within(dialog).queryByRole('textbox'))).toBe(
        isCancellation,
      )

      confirm(dialog, 'Refund money')

      expect(await screen.findByText('Refunding')).toBeDefined()
      expect(api.refund).toHaveBeenCalledWith({
        id: 'order-10214',
        input: { reason: null },
      })
    },
  )

  test('asks again for a return that is on its way', async () => {
    await openOrder({
      status: OrderStatus.CANCELLED,
      paymentStatus: PaymentStatus.REFUNDING,
    })

    press('Refund')

    expect(screen.getByText(/not returned twice/)).toBeDefined()
  })

  test('sends once while the answer is awaited, and stays open', async () => {
    const pending = Promise.withResolvers<ApiAnswer>()
    const api = await openOrder()
    api.changeStatus.mockReturnValue(pending.promise)

    press('Complete')

    const dialog = getDialog('Complete order 10214?')

    confirm(dialog, 'Complete order')
    confirm(dialog, 'Complete order')
    confirm(dialog, 'Go back')

    expect(getDialog('Complete order 10214?')).toBe(dialog)

    pending.resolve(createChangeAnswer('changeOrderStatus', {}))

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
      STALE_MESSAGE,
    ],
    [
      'nothing to return',
      createRefusal(API_FAILURE_CODE.CONFLICT),
      STALE_MESSAGE,
    ],
    [
      'no network',
      new Error('Network is down'),
      'The shop cannot be reached. Check the connection and retry.',
    ],
  ])('says why and reads the order anew: %s', async (_, refusal, message) => {
    const error = jest.spyOn(toast, 'error')
    const api = await openOrder()
    api.changeStatus.mockReturnValue(refusal)
    api.order.mockReturnValue(
      createOrderAnswer({ ...CASH_ORDER, status: OrderStatus.COMPLETED }),
    )

    press('Cancel')
    confirm(getDialog('Cancel order 10214?'), 'Cancel order')

    await waitFor(() => expect(error).toHaveBeenCalledWith(message))

    expect(await screen.findByText('Completed')).toBeDefined()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(getButtonNames()).toEqual([])
  })

  test('shows a guest the buttons, turned off with the reason', async () => {
    enterGuestView()
    stubGuestApi()

    renderPanel('/orders/order-10214')
    await screen.findByRole('heading', { level: 1, name: 'Order 10214' })

    const buttons = screen.getAllByRole<HTMLButtonElement>('button', {
      name: /^(Complete|Cancel|Refund)$/,
      description: 'A guest can not change an order.',
    })

    expect(
      buttons.map((button) => [button.textContent, button.disabled]),
    ).toEqual([
      ['Complete', true],
      ['Refund', true],
    ])
    expect(screen.getByText('A guest can not change an order.')).toBeDefined()
  })
})
