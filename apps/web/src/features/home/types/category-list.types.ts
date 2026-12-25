import type { CategoriesQuery } from '@/shared/graphql/generated'

export type CategoryListItem = Pick<
  CategoriesQuery['categories'][number],
  'id' | 'name' | 'slug'
>

export interface CategoryListProps {
  categories: CategoryListItem[]
}
