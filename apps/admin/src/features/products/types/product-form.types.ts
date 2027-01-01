import type { ComponentProps, ReactNode, Ref } from 'react'
import type { FieldSchema, Form, FormItem, SubmitAction } from '@swoosh/forms'
import type { ProductDetailsFragment } from '@/shared/graphql/generated'
import type { PhotoList } from '@/shared/photos'
import type { useProductConflict } from '../hooks'
import type { ProductState } from './products.types'

export type ProductDetails = ProductDetailsFragment

export type ProductDetailsColor = ProductDetails['colors'][number]

export interface ColorValues {
  colorId: string
  name: string
  hex: string
  sizes: string
}

export type NamedColor = Pick<ColorValues, 'name'>

export interface PricedValues {
  price: string
}

export interface ProductFormValues {
  name: string
  slug: string
  description: string
  categoryId: string
  gender: string
  price: string
  oldPrice: string
  isNew: boolean
  isHit: boolean
  colors: ColorValues[]
  material: string
  country: string
  releaseYear: string
}

export type ProductStateSource = Pick<
  ProductDetails,
  'isWithdrawn' | 'publishedAt'
>

export type ProductField = FormItem<ProductFormValues>

export type ProductInputField = FieldSchema<ProductFormValues>

type ProductFormProp<Name extends 'onSubmit' | 'submitVariant'> =
  ComponentProps<typeof Form<ProductFormValues>>[Name]

export interface CategoryOption {
  value: string
  label: string
}

export interface ProductPanelParts {
  state: ReactNode
  afterSubmit: ReactNode
  notes: ReactNode
}

export type ProductClassNames = Partial<
  Record<
    | 'main'
    | 'section'
    | 'pair'
    | 'marks'
    | 'color'
    | 'panel'
    | 'actions'
    | 'notes',
    string
  >
>

export interface ProductFieldsParts {
  product: ProductDetails | undefined
  isCopy: boolean
  categories: CategoryOption[]
  categoriesNotice: ReactNode
  photos: ReactNode
  panel: ProductPanelParts
}

export interface ProductFormProps {
  product: ProductDetails | undefined
  source?: ProductDetails | undefined
  defaultValues: ProductFormValues
  panel: ProductPanelParts
  stock: ReactNode
  photos: ReactNode
  submitLabel: string
  submitVariant?: ProductFormProp<'submitVariant'>
  submitActions?: SubmitAction[] | undefined
  isBusy?: boolean | undefined
  formKey?: number
  onDirtyChange?: ((isDirty: boolean) => void) | undefined
  onSubmit: ProductFormProp<'onSubmit'>
}

export interface CategoriesNoticeProps {
  isEmpty: boolean
  errorMessage: string | undefined
  reload: () => Promise<void>
}

export interface ProductStateLineProps {
  ref?: Ref<HTMLParagraphElement>
  product: ProductDetails | undefined
}

export type StateButtons = Pick<
  ProductFormProps,
  'submitLabel' | 'submitVariant' | 'submitActions'
>

export interface ProductViewProps {
  id: string
}

export interface ProductCreationProps {
  source?: ProductDetails | undefined
}

export interface ProductToolsProps {
  productId: string
  hasUnsaved: boolean
}

export interface ProductSheetProps {
  product: ProductDetails
}

export interface SizedPhoto {
  sizes: unknown[]
}

export interface SheetColorProps {
  color: ProductDetailsColor
}

export interface ProductEditorProps {
  base: ProductDetails
  product: ProductDetails
  onBaseChange: (product: ProductDetails) => void
}

export interface PanelActionsProps {
  productId: string
  productState: ProductState
  hasUnsaved: boolean
  hasConflict: boolean
  isReading: boolean
  isSaving: boolean
  isTakingOff: boolean
  onShowNewest: () => Promise<void>
  onTakeOff: () => Promise<void>
}

export interface TakeOffButtonProps {
  isTakingOff: boolean
  isDisabled: boolean
  onClick: () => void
}

export interface ProductNotesProps {
  product: ProductDetails | undefined
}

export interface SectionTitleProps {
  title: string
}

export interface ProductStockProps {
  product: ProductDetails
  onUnsavedChange: (hasUnsaved: boolean) => void
}

export interface PublishQuestionProps {
  isOpen: boolean
  onAnswer: (isConfirmed: boolean) => void
}

export type ProductConflict = ReturnType<typeof useProductConflict>

export interface ProductPhotosProps {
  list: PhotoList | undefined
}
