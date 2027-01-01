import type { Ref } from 'react'
import type { FieldErrorCode } from '@swoosh/shared'
import type { TableSort } from '@swoosh/ui'
import type {
  AdminProductSort,
  AdminProductsQuery,
  ProductGender,
  StockLevel,
} from '@/shared/graphql/generated'
import type { FilterOption, ListChanges } from '@/shared/list'
import type { useStockDraft } from '../hooks'
import type { PRODUCT_STATE, STOCK_STEP } from '../constants'

export type ProductState = (typeof PRODUCT_STATE)[keyof typeof PRODUCT_STATE]

export type ProductRow = AdminProductsQuery['adminProducts']['items'][number]

export type StockColor = ProductRow['colors'][number]

export type StockSize = StockColor['sizes'][number]

export type StockDraft = Partial<Record<string, string>>

export type StockStep = (typeof STOCK_STEP)[keyof typeof STOCK_STEP]

export type StockDraftControls = ReturnType<typeof useStockDraft>

export type ParsedSizes = ReadSizes | RefusedSizes

export type StockedProduct = Pick<ProductRow, 'id' | 'name' | 'colors'>

export type StockFormParts = Pick<
  StockEditorProps,
  'isSaving' | 'onSavingChange' | 'onUnsavedChange'
>

export type StockedSize = Pick<StockSize, 'size' | 'stock'>

export interface ReadSizes {
  sizes: number[]
  code?: never
}

export interface RefusedSizes {
  sizes?: never
  code: FieldErrorCode
}

export interface ProductsAddress {
  state: string
  search: string
  category: string
  gender: string
  stock: string
  sort: string
}

export interface StateOption extends FilterOption {
  isWithdrawn: boolean | undefined
  isDraft: boolean | undefined
}

export interface GenderOption extends FilterOption {
  gender: ProductGender | undefined
}

export interface StockOption extends FilterOption {
  stock: StockLevel | undefined
}

export interface SortOption extends FilterOption {
  sort?: AdminProductSort
  tableSort?: TableSort
}

export interface ProductCellProps {
  product: ProductRow
}

export interface SavingParts {
  isSaving: boolean
  onSavingChange: (productId: string, isSaving: boolean) => void
}

export interface StockEditorProps extends SavingParts {
  product: StockedProduct
  hint?: string
  onUnsavedChange?: (hasUnsaved: boolean) => void
}

export interface NameCellProps extends ProductCellProps {
  isOpen: boolean
  onToggle: (productId: string) => void
}

export interface StockChange {
  sizeId: string
  change: number
}

export interface ProductColumnsParts {
  openIds: Set<string>
  onToggle: (productId: string) => void
}

export interface StockRefusal {
  shortSizeIds: string[]
  hasGoneSize: boolean
}

export interface StockColorProps {
  color: StockColor
  draft: StockDraftControls
  isGuest: boolean
  isSaving: boolean
}

export interface StockSizeProps {
  colorName: string
  size: StockSize
  draft: StockDraftControls
  isGuest: boolean
  isSaving: boolean
}

export interface ProductToolbarProps {
  address: ProductsAddress
  searchRef: Ref<HTMLInputElement>
  onChange: (changes: ListChanges) => void
  onSearch: (search: string) => void
}
