import { GENDER_LABELS } from '@swoosh/shared'
import {
  AdminProductSort,
  ProductGender,
  StockLevel,
} from '@/shared/graphql/generated'
import { ALL_OPTION } from '@/shared/list'
import type { StatusTone } from '@/shared/types'
import type {
  GenderOption,
  ProductState,
  SortOption,
  StateOption,
  StockOption,
} from '../types'

export const BEST_MATCH_LABEL = 'Best match'

export const PRODUCTS_PAGE_SIZE = 20

export const CATEGORY_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const NO_PRODUCT_FILTERS = {
  state: '',
  search: '',
  category: '',
  gender: '',
  stock: '',
}

export const PRODUCT_STATE = {
  ON_SALE: 'ON_SALE',
  DRAFT: 'DRAFT',
  WITHDRAWN: 'WITHDRAWN',
} as const

export const STATE_LABELS: Record<ProductState, string> = {
  [PRODUCT_STATE.ON_SALE]: 'On sale',
  [PRODUCT_STATE.DRAFT]: 'Draft',
  [PRODUCT_STATE.WITHDRAWN]: 'Withdrawn',
}

export const STATE_TONES: Record<ProductState, StatusTone> = {
  [PRODUCT_STATE.ON_SALE]: 'green',
  [PRODUCT_STATE.DRAFT]: 'orange',
  [PRODUCT_STATE.WITHDRAWN]: 'grey',
}

export const STATE_OPTIONS: StateOption[] = [
  { ...ALL_OPTION, isWithdrawn: undefined, isDraft: undefined },
  {
    value: 'on-sale',
    label: STATE_LABELS[PRODUCT_STATE.ON_SALE],
    isWithdrawn: false,
    isDraft: undefined,
  },
  { value: 'drafts', label: 'Drafts', isWithdrawn: undefined, isDraft: true },
  {
    value: 'withdrawn',
    label: STATE_LABELS[PRODUCT_STATE.WITHDRAWN],
    isWithdrawn: true,
    isDraft: false,
  },
]

export const GENDER_OPTIONS: GenderOption[] = [
  { ...ALL_OPTION, gender: undefined },
  { value: 'men', label: GENDER_LABELS.MEN, gender: ProductGender.MEN },
  { value: 'women', label: GENDER_LABELS.WOMEN, gender: ProductGender.WOMEN },
  { value: 'kids', label: GENDER_LABELS.KIDS, gender: ProductGender.KIDS },
  {
    value: 'unisex',
    label: GENDER_LABELS.UNISEX,
    gender: ProductGender.UNISEX,
  },
]

export const STOCK_OPTIONS: StockOption[] = [
  { ...ALL_OPTION, stock: undefined },
  { value: 'in-stock', label: 'In stock', stock: StockLevel.IN_STOCK },
  { value: 'low', label: 'Running low', stock: StockLevel.LOW },
  { value: 'sold-out', label: 'Sold out', stock: StockLevel.SOLD_OUT },
]

export const SORT_OPTIONS: SortOption[] = [
  { value: '', label: 'Newest first' },
  {
    value: 'name-asc',
    label: 'Name: A to Z',
    sort: AdminProductSort.NAME_ASC,
    tableSort: { columnId: 'name', direction: 'ascending' },
  },
  {
    value: 'name-desc',
    label: 'Name: Z to A',
    sort: AdminProductSort.NAME_DESC,
    tableSort: { columnId: 'name', direction: 'descending' },
  },
  {
    value: 'price-asc',
    label: 'Price: low to high',
    sort: AdminProductSort.PRICE_ASC,
    tableSort: { columnId: 'price', direction: 'ascending' },
  },
  {
    value: 'price-desc',
    label: 'Price: high to low',
    sort: AdminProductSort.PRICE_DESC,
    tableSort: { columnId: 'price', direction: 'descending' },
  },
  {
    value: 'stock-asc',
    label: 'Stock: low to high',
    sort: AdminProductSort.STOCK_ASC,
    tableSort: { columnId: 'stock', direction: 'ascending' },
  },
  {
    value: 'stock-desc',
    label: 'Stock: high to low',
    sort: AdminProductSort.STOCK_DESC,
    tableSort: { columnId: 'stock', direction: 'descending' },
  },
]
