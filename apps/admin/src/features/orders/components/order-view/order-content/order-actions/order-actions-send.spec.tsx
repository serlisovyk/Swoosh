import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, screen, waitFor, within } from '@testing-library/react'
import { API_FAILURE_CODE } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import { DeliveryMethod, OrderStatus } from '@/shared/graphql/generated'
import {
  CASH_ORDER,
  confirmDialog,
  createOrderAnswer,
  createOrderChangeAnswer,
  createRefusal,
  getActionButtonNames,
  getDialog,
  installDialogStubs,
  installPopoverStubs,
  openOrderPage,
  pressButton,
  STALE_ORDER_MESSAGE,
} from '@/tests/utils'

describe('OrderActions: sending', () => {
  beforeAll(installPopoverStubs)

  beforeAll(installDialogStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test.each([
    [
      DeliveryMethod.COURIER,
      'Mark as sent',
      'Mark order 10214 as sent?',
      /gets a letter that the order is on its way/,
      'Mark as sent',
      'The order is marked as sent',
      'Sent',
    ],
    [
      DeliveryMethod.PICKUP,
      'Ready for pickup',
      'Mark order 10214 as ready for pickup?',
      /gets a letter that the order is ready for pickup/,
      'Mark as ready',
      'The order is ready for pickup',
      'Ready for pickup',
    ],
  ])(
    'sends a %s order after a confirmation',
    async (deliveryMethod, button, title, warning, sure, done, status) => {
      const success = jest.spyOn(toast, 'success')
      const api = await openOrderPage({ ...CASH_ORDER, deliveryMethod })
      api.changeStatus.mockReturnValue(
        createOrderChangeAnswer('changeOrderStatus', {
          status: OrderStatus.SENT,
        }),
      )

      pressButton(button)

      const dialog = getDialog(title)

      expect(within(dialog).getByText(warning)).toBeDefined()
      expect(within(dialog).queryByRole('textbox')).toBeNull()

      confirmDialog(dialog, sure)

      await waitFor(() => expect(success).toHaveBeenCalledWith(done))

      expect(api.changeStatus).toHaveBeenCalledWith({
        id: 'order-10214',
        input: { status: OrderStatus.SENT, reason: null },
      })
      expect(await screen.findByText(status)).toBeDefined()
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(getActionButtonNames()).toEqual(['Complete', 'Cancel'])
      expect(document.activeElement?.textContent).toContain(status)
    },
  )

  test('says that an order was sent by somebody else', async () => {
    const error = jest.spyOn(toast, 'error')
    const api = await openOrderPage()
    api.changeStatus.mockReturnValue(
      createRefusal(API_FAILURE_CODE.VALIDATION_FAILED),
    )
    api.order.mockReturnValue(
      createOrderAnswer({ ...CASH_ORDER, status: OrderStatus.SENT }),
    )

    pressButton('Mark as sent')
    confirmDialog(getDialog('Mark order 10214 as sent?'), 'Mark as sent')

    await waitFor(() => expect(error).toHaveBeenCalledWith(STALE_ORDER_MESSAGE))

    expect(await screen.findByText('Sent')).toBeDefined()
    expect(getActionButtonNames()).toEqual(['Complete', 'Cancel'])
  })
})
