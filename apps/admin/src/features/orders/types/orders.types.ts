import type { ReactNode, Ref } from 'react'
import type { TableSort } from '@swoosh/ui'
import type {
  AdminOrderQuery,
  AdminOrdersInput,
  AdminOrdersQuery,
  DeliveryMethod,
  GuestOrderQuery,
  GuestOrdersQuery,
  OrderSort,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '@/shared/graphql/generated'
import type { ListChanges } from '@/shared/list'
import type { ORDER_ACTION } from '../constants'

export type OrdersData =
  | AdminOrdersQuery['adminOrders']
  | GuestOrdersQuery['guestOrders']

export type OrderRow = OrdersData['items'][number]

export type StaffOrderData = AdminOrderQuery['adminOrder']

export type OrderData = StaffOrderData | GuestOrderQuery['guestOrder']

export type OrderActionTarget = Pick<OrderData, 'id' | 'deliveryMethod'>

export type OrderPaymentInfo = Pick<OrderData, 'status' | 'paymentStatus'>

export type OrderStatusInfo = Pick<OrderData, 'status' | 'deliveryMethod'>

export type PairItem = StaffOrderData['items'][number]

export type OrderAction = (typeof ORDER_ACTION)[keyof typeof ORDER_ACTION]

export type PaymentLabels = Record<PaymentStatus | PaymentMethod, string>

export type PaymentFilter = Pick<
  AdminOrdersInput,
  'paymentStatus' | 'paymentMethod'
>

export interface BuyerData {
  email: string
}

export interface ListOrigin {
  listQuery: string
}

export interface OrderViewProps {
  id: string
}

export interface PairRow extends PairItem {
  id: string
}

export interface NoteDraft {
  text: string
  version: number
}

export interface NoteAnswer {
  version: number
  isSaved: boolean
}

export interface SumLine {
  label: string
  value: string
}

export interface OrderPartProps {
  order: OrderData
}

export interface OrderNoteProps {
  order: StaffOrderData
}

export interface OrderActionsProps {
  order: OrderData
  onAnswer: () => void
}

export interface OrderActionDialogProps extends OrderActionsProps {
  action: OrderAction
  isOpen: boolean
  onClose: () => void
}

export interface OrderPendingProps {
  errorMessage: string | undefined
  onRetry: () => Promise<void>
}

export interface OrderSectionProps {
  title: string
  children: ReactNode
}

export interface PairRowProps {
  pair: PairRow
}

export interface FilterOption {
  value: string
  label: string
}

export interface StatusOption extends FilterOption {
  status: OrderStatus | undefined
}

export interface PaymentOption extends FilterOption {
  filter: PaymentFilter
}

export interface DeliveryOption extends FilterOption {
  deliveryMethod: DeliveryMethod | undefined
}

export interface SortOption extends FilterOption, TableSort {
  sort: OrderSort
}

export interface OrdersAddress {
  status: string
  search: string
  payment: string
  delivery: string
  sort: string
}

export interface OrderCellProps {
  order: OrderRow
}

export interface StatusCellProps {
  order: OrderStatusInfo
}

export interface PaymentCellProps {
  order: Pick<OrderRow, 'paymentStatus' | 'paymentMethod'>
}

export interface PairPhotoProps {
  item: OrderRow['items'][number]
}

export interface OrderToolbarProps {
  address: OrdersAddress
  searchRef: Ref<HTMLInputElement>
  isGuest: boolean
  onChange: (changes: ListChanges) => void
  onSearch: (search: string) => void
}

export interface OrderNoticeProps {
  errorMessage: string | undefined
  hasNoOrders: boolean
  onRetry: () => Promise<void>
  onClear: (() => void) | undefined
}
