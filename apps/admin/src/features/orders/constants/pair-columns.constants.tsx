import { formatPrice } from '@swoosh/shared'
import type { TableColumn } from '@swoosh/ui'
import { PairCell } from '../components/pair-cell'
import { PriceCell } from '../components/price-cell'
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
    renderCell: (pair) => <PriceCell pair={pair} />,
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
