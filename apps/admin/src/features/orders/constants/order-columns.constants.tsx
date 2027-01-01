import { DELIVERY_METHOD_LABELS, formatPrice } from '@swoosh/shared'
import type { TableColumn } from '@swoosh/ui'
import { CustomerCell } from '../components/customer-cell'
import { NumberCell } from '../components/number-cell'
import { PairsCell } from '../components/pairs-cell'
import { PaymentCell } from '../components/payment-cell'
import { StatusCell } from '../components/status-cell'
import type { OrderRow } from '../types'

export const ORDER_COLUMNS: TableColumn<OrderRow>[] = [
  {
    id: 'number',
    header: 'Order',
    isSortable: true,
    renderCell: (order) => <NumberCell order={order} isFromList />,
  },
  {
    id: 'pairs',
    header: 'Pairs',
    renderCell: (order) => <PairsCell order={order} />,
  },
  {
    id: 'customer',
    header: 'Customer',
    hasLongWords: true,
    renderCell: (order) => <CustomerCell order={order} />,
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
    isSortable: true,
    isAlignedRight: true,
    renderCell: (order) => formatPrice(order.total),
  },
]
