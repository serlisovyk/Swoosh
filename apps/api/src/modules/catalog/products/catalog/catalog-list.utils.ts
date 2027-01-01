import {
  and,
  desc,
  eq,
  exists,
  gt,
  gte,
  inArray,
  isNotNull,
  isNull,
  lte,
  sql,
  type SQL,
} from 'drizzle-orm'
import { QueryBuilder } from 'drizzle-orm/pg-core'
import { productColors, products, productSizes } from '../products.tables'
import { isNamedLike, toNameSimilarity } from '../products-search.utils'
import type { ProductsInput } from './catalog.input'
import { PRODUCT_SORT } from './catalog.enums'
import { GENDERS_BY_FILTER, ORDER_BY_SORT } from './catalog.constants'

export function toCardOrder({ sort, search }: ProductsInput): SQL[] {
  if (sort) return ORDER_BY_SORT[sort]

  const newestFirst = ORDER_BY_SORT[PRODUCT_SORT.NEWEST]

  if (!search) return newestFirst

  return [desc(toNameSimilarity(search)), ...newestFirst]
}

export function toCardFilter(input: ProductsInput): SQL | undefined {
  const {
    categoryIds,
    genders,
    materials,
    minPrice,
    maxPrice,
    isHit,
    isNew,
    hasDiscount,
    search,
  } = input

  const conditions = [eq(products.isWithdrawn, false)]

  if (categoryIds?.length) {
    conditions.push(inArray(products.categoryId, categoryIds))
  }

  if (genders?.length) {
    const matching = genders.flatMap((gender) => GENDERS_BY_FILTER[gender])

    conditions.push(inArray(products.gender, matching))
  }

  if (materials?.length) {
    const lowered = materials.map((material) => sql`lower(${material})`)

    conditions.push(inArray(sql`lower(${products.material})`, lowered))
  }

  if (typeof minPrice === 'number') {
    conditions.push(gte(products.price, minPrice))
  }

  if (typeof maxPrice === 'number') {
    conditions.push(lte(products.price, maxPrice))
  }

  if (typeof isHit === 'boolean') {
    conditions.push(eq(products.isHit, isHit))
  }

  if (typeof isNew === 'boolean') {
    conditions.push(eq(products.isNew, isNew))
  }

  if (hasDiscount === true) {
    conditions.push(isNotNull(products.oldPrice))
  }

  if (hasDiscount === false) {
    conditions.push(isNull(products.oldPrice))
  }

  if (search) {
    conditions.push(isNamedLike(search))
  }

  return and(...conditions, toColorSizeFilter(input))
}

function toColorSizeFilter({ colors, sizes }: ProductsInput): SQL | undefined {
  if (!colors?.length && !sizes?.length) return

  const conditions = [eq(productColors.productId, products.id)]

  if (colors?.length) {
    const lowered = colors.map((color) => sql`lower(${color})`)

    conditions.push(inArray(sql`lower(${productColors.name})`, lowered))
  }

  if (sizes?.length) {
    conditions.push(
      inArray(productSizes.size, sizes),
      gt(productSizes.stock, 0),
    )
  }

  const pairs = new QueryBuilder()
    .select({ id: productSizes.id })
    .from(productColors)
    .innerJoin(productSizes, eq(productSizes.colorId, productColors.id))
    .where(and(...conditions))

  return exists(pairs)
}
