import type { TableColumn } from '@swoosh/ui'
import { CategoryName } from '../../components/category-name'
import { CategoryOrder } from '../../components/category-order'
import type { CategoryColumnsParts, CategoryRow } from '../../types'

export function createCategoryColumns({
  categories,
  ...order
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
          {...order}
          category={category}
          isFirst={category.id === categories[0]?.id}
          isLast={category.id === categories.at(-1)?.id}
        />
      ),
    },
  ]
}
