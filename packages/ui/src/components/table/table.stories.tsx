import { useState } from 'react'
import { Button } from '@ui/components/button'
import preview from '@ui/storybook/preview'
import { SORT_DIRECTION } from '@ui/constants'
import type { TableColumn, TableProps, TableSort } from '@ui/types'
import { Table } from './table'

interface Order {
  id: string
  number: number
  date: string
  pairs: string
  customer: string
  email: string
  delivery: string
  payment: string
  status: string
  total: number
}

type OrdersProps = Partial<TableProps<Order>>

const columns: TableColumn<Order>[] = [
  {
    id: 'number',
    header: 'Order',
    isSortable: true,
    renderCell: (order) => (
      <>
        <div>{order.number}</div>
        <div>{order.date}</div>
      </>
    ),
  },
  { id: 'pairs', header: 'Pairs', renderCell: (order) => order.pairs },
  {
    id: 'customer',
    header: 'Customer',
    hasLongWords: true,
    renderCell: (order) => (
      <>
        <div>{order.customer}</div>
        <div>{order.email}</div>
      </>
    ),
  },
  { id: 'delivery', header: 'Delivery', renderCell: (order) => order.delivery },
  { id: 'payment', header: 'Payment', renderCell: (order) => order.payment },
  { id: 'status', header: 'Status', renderCell: (order) => order.status },
  {
    id: 'total',
    header: 'Total',
    isSortable: true,
    isAlignedRight: true,
    renderCell: (order) => `$${order.total}`,
  },
]

const orders: Order[] = [
  {
    id: '10214',
    number: 10_214,
    date: 'Dec 27, 14:05',
    pairs: 'Harbor Low, White and 2 more',
    customer: 'Jane Doe',
    email: 'jane@example.com',
    delivery: 'Courier',
    payment: 'Paid online',
    status: 'Processing',
    total: 139,
  },
  {
    id: '10213',
    number: 10_213,
    date: 'Dec 27, 11:40',
    pairs: 'Court High, Black',
    customer: 'John Smith',
    email: 'john@example.com',
    delivery: 'Pickup',
    payment: 'Card on receipt',
    status: 'Completed',
    total: 99,
  },
  {
    id: '10212',
    number: 10_212,
    date: 'Dec 26, 19:12',
    pairs: 'Trail Runner, Green and 1 more',
    customer: 'Sam Lee',
    email: 'sam@example.com',
    delivery: 'Courier',
    payment: 'Refund failed',
    status: 'Cancelled',
    total: 1248,
  },
]

const longOrders: Order[] = [
  {
    id: '1',
    number: 2_147_483_647,
    date: 'Dec 27, 14:05',
    pairs: 'Harbor Low Breathable Recycled Engineered Mesh, Off White',
    customer: 'Maximiliana Alexandrina Featherstonehaugh-Worthington',
    email: 'maximiliana.alexandrina.featherstonehaugh@example.com',
    delivery: 'Courier',
    payment: 'Card on receipt',
    status: 'Processing',
    total: 1_000_000,
  },
]

function OrdersTable(props: OrdersProps) {
  const [sort, setSort] = useState<TableSort>({
    columnId: 'number',
    direction: SORT_DIRECTION.DESCENDING,
  })

  return (
    <Table
      aria-label="Orders"
      columns={columns}
      rows={orders}
      sort={sort}
      onSortChange={setSort}
      {...props}
    />
  )
}

const meta = preview.meta({ title: 'Table', component: OrdersTable })

export const Rows = meta.story()

export const FirstLoad = meta.story({
  args: { rows: [], isLoading: true },
})

export const NextLoad = meta.story({ args: { isLoading: true } })

export const NothingFound = meta.story({
  args: {
    rows: [],
    notice: (
      <>
        <p>No orders match</p>
        <Button>Clear search and filters</Button>
      </>
    ),
  },
})

export const NoRowsAtAll = meta.story({
  args: { rows: [], notice: <p>No orders yet</p> },
})

export const Failed = meta.story({
  args: {
    notice: (
      <>
        <p>The shop cannot be reached. Check the connection and retry.</p>
        <Button>Retry</Button>
      </>
    ),
  },
})

export const OpenRow = meta.story({
  args: {
    renderDetails: (order) =>
      order.id === '10213' && <p>Everything else about order {order.number}</p>,
  },
})

export const LongText = meta.story({ args: { rows: longOrders } })
