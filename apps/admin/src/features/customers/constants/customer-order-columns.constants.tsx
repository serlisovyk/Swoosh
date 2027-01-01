import { DELIVERY_METHOD_LABELS, formatPrice } from '@swoosh/shared'
import type { TableColumn } from '@swoosh/ui'
import {
  NumberCell,
  PairNames,
  PaymentCell,
  StatusCell,
} from '@/features/orders'
import type { CustomerOrderRow } from '../types'

export const CUSTOMER_ORDER_COLUMNS: TableColumn<CustomerOrderRow>[] = [
  {
    id: 'number',
    header: 'Order',
    renderCell: (order) => <NumberCell order={order} />,
  },
  {
    id: 'pairs',
    header: 'Pairs',
    renderCell: ({ items }) => <PairNames items={items} />,
  },
  {
    id: 'delivery',
    header: 'Delivery',
    renderCell: (order) => DELIVERY_METHOD_LABELS[order.deliveryMethod],
  },
  {
    id: 'payment',
    header: 'Payment',
    renderCell: (order) => <PaymentCell order={order} />,
  },
  {
    id: 'status',
    header: 'Status',
    renderCell: (order) => <StatusCell order={order} />,
  },
  {
    id: 'total',
    header: 'Total',
    isAlignedRight: true,
    renderCell: (order) => formatPrice(order.total),
  },
]
