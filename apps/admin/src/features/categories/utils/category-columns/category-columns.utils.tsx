import type { TableColumn } from '@swoosh/ui'
import { CategoryActions } from '../../components/category-actions'
import { CategoryName } from '../../components/category-name'
import { CategoryOrder } from '../../components/category-order'
import type { CategoryColumnsParts, CategoryRow } from '../../types'

export function createCategoryColumns({
  categories,
  isGuest,
  isMoving,
  onMove,
  onEdit,
  onDelete,
}: CategoryColumnsParts): TableColumn<CategoryRow>[] {
  return [
    {
      id: 'name',
      header: 'Name',
      hasLongWords: true,
      renderCell: (category) => <CategoryName category={category} />,
    },
    {
      id: 'address',
      header: 'Address',
      hasLongWords: true,
      renderCell: (category) => category.slug,
    },
    {
      id: 'order',
      header: 'Order',
      renderCell: (category) => (
        <CategoryOrder
          isGuest={isGuest}
          isMoving={isMoving}
          onMove={onMove}
          category={category}
          isFirst={category.id === categories[0]?.id}
          isLast={category.id === categories.at(-1)?.id}
        />
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      renderCell: (category) => (
        <CategoryActions
          category={category}
          isGuest={isGuest}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ),
    },
  ]
}
