import type { ComponentProps, ReactNode, Ref } from 'react'
import type { FieldSchema, Form, FormItem, SubmitAction } from '@swoosh/forms'
import type { ProductDetailsFragment } from '@/shared/graphql/generated'

export type ProductDetails = ProductDetailsFragment

export type ProductDetailsColor = ProductDetails['colors'][number]

export interface ColorValues {
  colorId: string
  name: string
  hex: string
  sizes: string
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
}

export type ProductClassNames = Partial<
  Record<'main' | 'section' | 'pair' | 'marks' | 'color' | 'panel', string>
>

export interface ProductFieldsParts {
  product: ProductDetails | undefined
  categories: CategoryOption[]
  categoriesNotice: ReactNode
  panel: ProductPanelParts
}

export interface ProductFormProps {
  product: ProductDetails | undefined
  defaultValues: ProductFormValues
  panel: ProductPanelParts
  stock: ReactNode
  submitLabel: string
  submitVariant?: ProductFormProp<'submitVariant'>
  submitActions?: SubmitAction[] | undefined
  isBusy?: boolean | undefined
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
