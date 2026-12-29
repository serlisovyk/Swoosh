import type { Ref } from 'react'
import type { TableSort } from '@swoosh/ui'
import type {
  AdminProductSort,
  AdminProductsQuery,
  ProductGender,
  StockLevel,
} from '@/shared/graphql/generated'
import type { FilterOption, ListChanges } from '@/shared/list'
import type { PRODUCT_STATE } from '../constants'

export type ProductState = (typeof PRODUCT_STATE)[keyof typeof PRODUCT_STATE]

export type ProductRow = AdminProductsQuery['adminProducts']['items'][number]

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

export interface ProductToolbarProps {
  address: ProductsAddress
  searchRef: Ref<HTMLInputElement>
  onChange: (changes: ListChanges) => void
  onSearch: (search: string) => void
}
