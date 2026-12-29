import type { CategoriesQuery } from '@/shared/graphql/generated'
import type { useCategoryRemoval } from '../hooks/use-category-removal'
import type { MOVE_DIRECTION } from '../constants'

export type MoveDirection = (typeof MOVE_DIRECTION)[keyof typeof MOVE_DIRECTION]

export type CategoryRow = CategoriesQuery['categories'][number]

export type MoveCategory = (
  category: CategoryRow,
  direction: MoveDirection,
) => Promise<void>

export type ReloadCategories = () => Promise<void>

export interface MovedButton {
  id: string
  direction: MoveDirection
  place: number
  count: number
}

export interface CategorySaveParts {
  category: CategoryRow | undefined
  reload: ReloadCategories
  onSaved: () => void
}

export interface CategoryColumnsParts {
  categories: CategoryRow[]
  isGuest: boolean
  isMoving: boolean
  onMove: MoveCategory
  onEdit: (category: CategoryRow) => void
  onDelete: (category: CategoryRow) => void
}

export interface CategoryActionsProps {
  category: CategoryRow
  isGuest: boolean
  onEdit: (category: CategoryRow) => void
  onDelete: (category: CategoryRow) => void
}

export interface CategoryRemovalProps {
  removal: ReturnType<typeof useCategoryRemoval>
}

export interface CategoryFormDialogProps {
  category: CategoryRow | undefined
  isOpen: boolean
  reload: ReloadCategories
  onClose: () => void
}

export interface CategoryNameProps {
  category: CategoryRow
}

export interface CategoryOrderProps {
  category: CategoryRow
  isFirst: boolean
  isLast: boolean
  isGuest: boolean
  isMoving: boolean
  onMove: MoveCategory
}
