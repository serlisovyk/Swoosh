import { DELIVERY_METHOD_LABELS, ORDER_STATUS_LABELS } from '@swoosh/shared'
import {
  DeliveryMethod,
  OrderSort,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '@/shared/graphql/generated'
import { ALL_OPTION } from '@/shared/list'
import type { StatusTone } from '@/shared/types'
import type {
  DeliveryOption,
  PaymentLabels,
  PaymentOption,
  SortOption,
  StatusOption,
} from '../types'

export const GUEST_ORDERS_CSV_REASON =
  'A guest can not download orders: the file holds personal data.'

export const ORDERS_PAGE_SIZE = 20

export const SHOWN_PHOTOS = 2

export const ORDER_NUMBER_PATTERN = /^[1-9]\d{0,8}$/

export const NO_ORDER_FILTERS = { search: '', payment: '', delivery: '' }

export const STATUS_OPTIONS: StatusOption[] = [
  { ...ALL_OPTION, status: undefined },
  {
    value: 'processing',
    label: ORDER_STATUS_LABELS.PROCESSING,
    status: OrderStatus.PROCESSING,
  },
  {
    value: 'sent',
    label: ORDER_STATUS_LABELS.SENT,
    status: OrderStatus.SENT,
  },
  {
    value: 'completed',
    label: ORDER_STATUS_LABELS.COMPLETED,
    status: OrderStatus.COMPLETED,
  },
  {
    value: 'cancelled',
    label: ORDER_STATUS_LABELS.CANCELLED,
    status: OrderStatus.CANCELLED,
  },
]

export const ORDER_STATUS_TONES: Record<OrderStatus, StatusTone> = {
  [OrderStatus.PROCESSING]: 'orange',
  [OrderStatus.SENT]: 'blue',
  [OrderStatus.COMPLETED]: 'green',
  [OrderStatus.CANCELLED]: 'grey',
}

export const PAYMENT_LABELS: PaymentLabels = {
  [PaymentStatus.PAID]: 'Paid online',
  [PaymentStatus.UNPAID]: 'Not paid',
  [PaymentStatus.REFUNDING]: 'Refunding',
  [PaymentStatus.REFUNDED]: 'Refunded',
  [PaymentStatus.REFUND_FAILED]: 'Refund failed',
  [PaymentMethod.CASH]: 'Cash',
  [PaymentMethod.CARD_ON_RECEIPT]: 'Card on receipt',
  [PaymentMethod.ONLINE]: 'Online',
}

export const PAYMENT_OPTIONS: PaymentOption[] = [
  { ...ALL_OPTION, filter: {} },
  {
    value: 'paid',
    label: PAYMENT_LABELS.PAID,
    filter: { paymentStatus: PaymentStatus.PAID },
  },
  {
    value: 'unpaid',
    label: PAYMENT_LABELS.UNPAID,
    filter: { paymentStatus: PaymentStatus.UNPAID },
  },
  {
    value: 'refunding',
    label: PAYMENT_LABELS.REFUNDING,
    filter: { paymentStatus: PaymentStatus.REFUNDING },
  },
  {
    value: 'refunded',
    label: PAYMENT_LABELS.REFUNDED,
    filter: { paymentStatus: PaymentStatus.REFUNDED },
  },
  {
    value: 'refund-failed',
    label: PAYMENT_LABELS.REFUND_FAILED,
    filter: { paymentStatus: PaymentStatus.REFUND_FAILED },
  },
  {
    value: 'cash',
    label: PAYMENT_LABELS.CASH,
    filter: { paymentMethod: PaymentMethod.CASH },
  },
  {
    value: 'card',
    label: PAYMENT_LABELS.CARD_ON_RECEIPT,
    filter: { paymentMethod: PaymentMethod.CARD_ON_RECEIPT },
  },
]

export const DELIVERY_OPTIONS: DeliveryOption[] = [
  { ...ALL_OPTION, deliveryMethod: undefined },
  {
    value: 'courier',
    label: DELIVERY_METHOD_LABELS.COURIER,
    deliveryMethod: DeliveryMethod.COURIER,
  },
  {
    value: 'pickup',
    label: DELIVERY_METHOD_LABELS.PICKUP,
    deliveryMethod: DeliveryMethod.PICKUP,
  },
]

export const SORT_OPTIONS: SortOption[] = [
  {
    value: '',
    label: 'Newest first',
    sort: OrderSort.NUMBER_DESC,
    columnId: 'number',
    direction: 'descending',
  },
  {
    value: 'oldest',
    label: 'Oldest first',
    sort: OrderSort.NUMBER_ASC,
    columnId: 'number',
    direction: 'ascending',
  },
  {
    value: 'total-desc',
    label: 'Total: high to low',
    sort: OrderSort.TOTAL_DESC,
    columnId: 'total',
    direction: 'descending',
  },
  {
    value: 'total-asc',
    label: 'Total: low to high',
    sort: OrderSort.TOTAL_ASC,
    columnId: 'total',
    direction: 'ascending',
  },
]
