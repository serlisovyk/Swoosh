import { formatPrice } from '@swoosh/shared'
import type { TableColumn } from '@swoosh/ui'
import { PriceCell } from '@/shared/list'
import { PairCell } from '../components/pair-cell'
import type { PairRow } from '../types'

export const PAIR_COLUMNS: TableColumn<PairRow>[] = [
  {
    id: 'pair',
    header: 'Pair',
    renderCell: (pair) => <PairCell pair={pair} />,
  },
  {
    id: 'price',
    header: 'Price',
    isAlignedRight: true,
    renderCell: (pair) => (
      <PriceCell price={pair.price} oldPrice={pair.oldPrice} />
    ),
  },
  {
    id: 'quantity',
    header: 'Quantity',
    isAlignedRight: true,
    renderCell: (pair) => pair.quantity,
  },
  {
    id: 'sum',
    header: 'Sum',
    isAlignedRight: true,
    renderCell: (pair) => formatPrice(pair.sum),
  },
]
