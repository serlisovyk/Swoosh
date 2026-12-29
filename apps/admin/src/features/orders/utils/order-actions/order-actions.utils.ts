import { formatPrice } from '@swoosh/shared'
import { PaymentStatus } from '@/shared/graphql/generated'
import {
  OPEN_ORDER_STATUSES,
  ORDER_ACTION,
  REFUNDABLE_PAYMENT_STATUSES,
  UNRECEIVED_PAYMENT_STATUSES,
} from '../../constants'
import type { OrderAction, OrderData } from '../../types'

export function isOpenOrder({ status }: Pick<OrderData, 'status'>): boolean {
  return OPEN_ORDER_STATUSES.includes(status)
}

export function toOrderActions(
  order: Pick<OrderData, 'status' | 'paymentStatus'>,
  canRefund: boolean,
): OrderAction[] {
  const { paymentStatus } = order

  const isOpen = isOpenOrder(order)
  const isPaid = paymentStatus === PaymentStatus.PAID
  const isUnreceived =
    !!paymentStatus && UNRECEIVED_PAYMENT_STATUSES.includes(paymentStatus)
  const isRefundable =
    !!paymentStatus && REFUNDABLE_PAYMENT_STATUSES.includes(paymentStatus)

  const offered = [
    { action: ORDER_ACTION.COMPLETE, isOffered: isOpen && !isUnreceived },
    { action: ORDER_ACTION.CANCEL, isOffered: isOpen && !isPaid },
    { action: ORDER_ACTION.REFUND, isOffered: canRefund && isRefundable },
  ]

  return offered
    .filter(({ isOffered }) => isOffered)
    .map(({ action }) => action)
}

export function toActionWarning(action: OrderAction, order: OrderData): string {
  if (action === ORDER_ACTION.COMPLETE) {
    return 'The buyer gets a letter that the order is completed.'
  }

  if (action === ORDER_ACTION.CANCEL) {
    return 'The buyer gets a letter about the cancellation, and the pairs go back in stock.'
  }

  const price = formatPrice(order.total)

  if (isOpenOrder(order)) {
    return `The buyer gets ${price} back and the order is cancelled: the pairs go back in stock. A letter says so, and another one follows when the money has arrived.`
  }

  if (order.paymentStatus === PaymentStatus.REFUNDING) {
    return `The return of ${price} is already on its way. This asks for it again, in case it is stuck; the money is not returned twice.`
  }

  return `The buyer gets ${price} back, and a letter when the money has arrived. The status and the stock stay as they are.`
}
