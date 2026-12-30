import { GENDER_LABELS } from '@swoosh/shared'
import type { TableColumn } from '@swoosh/ui'
import { PriceCell } from '@/shared/list'
import { EditCell } from '../../components/edit-cell'
import { NameCell } from '../../components/name-cell'
import { StateCell } from '../../components/state-cell'
import { StockCell } from '../../components/stock-cell'
import type { ProductColumnsParts, ProductRow } from '../../types'

export function createProductColumns({
  openIds,
  onToggle,
}: ProductColumnsParts): TableColumn<ProductRow>[] {
  return [
    {
      id: 'name',
      header: 'Product',
      isSortable: true,
      hasLongWords: true,
      renderCell: (product) => (
        <NameCell
          product={product}
          isOpen={openIds.has(product.id)}
          onToggle={onToggle}
        />
      ),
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
    {
      id: 'edit',
      header: 'Edit',
      renderCell: (product) => <EditCell product={product} />,
    },
  ]
}
