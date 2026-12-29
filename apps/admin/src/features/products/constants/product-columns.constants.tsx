import { GENDER_LABELS } from '@swoosh/shared'
import type { TableColumn } from '@swoosh/ui'
import { PriceCell } from '@/shared/list'
import { NameCell } from '../components/name-cell'
import { StateCell } from '../components/state-cell'
import { StockCell } from '../components/stock-cell'
import type { ProductRow } from '../types'

export const PRODUCT_COLUMNS: TableColumn<ProductRow>[] = [
  {
    id: 'name',
    header: 'Product',
    isSortable: true,
    hasLongWords: true,
    renderCell: (product) => <NameCell product={product} />,
  },
  {
    id: 'category',
    header: 'Category',
    hasLongWords: true,
    renderCell: (product) => product.category.name,
  },
  {
    id: 'gender',
    header: 'Gender',
    renderCell: (product) => GENDER_LABELS[product.gender],
  },
  {
    id: 'price',
    header: 'Price',
    isSortable: true,
    isAlignedRight: true,
    renderCell: (product) => (
      <PriceCell price={product.price} oldPrice={product.oldPrice} />
    ),
  },
  {
    id: 'stock',
    header: 'Stock',
    isSortable: true,
    isAlignedRight: true,
    renderCell: (product) => <StockCell product={product} />,
  },
  {
    id: 'state',
    header: 'State',
    renderCell: (product) => <StateCell product={product} />,
  },
]
