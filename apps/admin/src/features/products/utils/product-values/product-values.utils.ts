import { ProductGender, type ProductInput } from '@/shared/graphql/generated'
import { NEW_COLOR_HEX } from '../../constants'
import type {
  ColorValues,
  ProductDetails,
  ProductDetailsColor,
  ProductFormValues,
} from '../../types'
import { formatCents, toCents } from '../price'
import { formatSizes, parseSizes } from '../sizes'

const EMPTY_COLOR: ColorValues = {
  colorId: '',
  name: '',
  hex: NEW_COLOR_HEX,
  sizes: '',
}

function toColorValues({ id, name, hex, sizes }: ProductDetailsColor) {
  return {
    colorId: id,
    name,
    hex: hex.toLowerCase(),
    sizes: formatSizes(sizes.map(({ size }) => size)),
  }
}

export function toFormValues(product?: ProductDetails): ProductFormValues {
  const oldPrice = product?.oldPrice
  const releaseYear = product?.releaseYear

  return {
    name: product?.name ?? '',
    slug: product?.slug ?? '',
    description: product?.description ?? '',
    categoryId: product?.category.id ?? '',
    gender: product?.gender ?? '',
    price: product ? formatCents(product.price) : '',
    oldPrice: oldPrice ? formatCents(oldPrice) : '',
    isNew: product?.isNew ?? false,
    isHit: product?.isHit ?? false,
    colors: product?.colors.map(toColorValues) ?? [{ ...EMPTY_COLOR }],
    material: product?.material ?? '',
    country: product?.country ?? '',
    releaseYear: releaseYear ? String(releaseYear) : '',
  }
}

function toOptionalText(text: string) {
  return text.trim() || null
}

function toColorInput({ colorId, name, hex, sizes }: ColorValues) {
  const parsed = parseSizes(sizes).sizes ?? []

  return {
    id: colorId || null,
    name: name.trim(),
    hex: hex.toLowerCase(),
    sizes: parsed.toSorted((first, second) => first - second),
  }
}

function toGender(value: string): ProductGender {
  const genders = Object.values(ProductGender)

  return genders.find((gender) => gender === value) ?? ProductGender.UNISEX
}

export function toProductInput(values: ProductFormValues): ProductInput {
  const oldPrice = values.oldPrice.trim()
  const releaseYear = values.releaseYear.trim()

  return {
    name: values.name.trim(),
    slug: values.slug.trim(),
    description: values.description.trim(),
    categoryId: values.categoryId,
    gender: toGender(values.gender),
    price: toCents(values.price) ?? 0,
    oldPrice: oldPrice ? (toCents(oldPrice) ?? 0) : null,
    isNew: values.isNew,
    isHit: values.isHit,
    colors: values.colors.map(toColorInput),
    material: toOptionalText(values.material),
    country: toOptionalText(values.country),
    releaseYear: releaseYear ? Number(releaseYear) : null,
  }
}

function toComparable(value: unknown) {
  if (!Array.isArray(value)) return JSON.stringify(value)

  const items = value.map((item) => JSON.stringify(item))

  return JSON.stringify(items.toSorted())
}

export function toProductChanges(
  values: ProductFormValues,
  product: ProductDetails,
): Partial<ProductInput> {
  const typed = toProductInput(values)
  const read: Record<string, unknown> = {
    ...toProductInput(toFormValues(product)),
  }

  const changed = Object.entries(typed).filter(
    ([name, value]) => toComparable(value) !== toComparable(read[name]),
  )

  return Object.fromEntries(changed)
}

export function toSavedValues(
  saved: ProductDetails,
  typed: ProductFormValues,
): ProductFormValues {
  const values = toFormValues(saved)
  const names = typed.colors.map(({ name }) => name.trim().toLowerCase())

  const colors = values.colors.toSorted(
    (first, second) =>
      names.indexOf(first.name.toLowerCase()) -
      names.indexOf(second.name.toLowerCase()),
  )

  return { ...values, colors }
}

export function forgetRemovedColors(
  changes: Partial<ProductInput>,
  newest: ProductDetails,
): Partial<ProductInput> {
  if (!changes.colors) return changes

  const ids = newest.colors.map(({ id }) => id)

  const colors = changes.colors.map((color) => {
    const isRemoved = Boolean(color.id) && !ids.some((id) => id === color.id)

    if (isRemoved) return { ...color, id: null }

    return color
  })

  return { ...changes, colors }
}
