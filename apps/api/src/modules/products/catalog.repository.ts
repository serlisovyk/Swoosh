import { Injectable } from '@nestjs/common'
import {
  and,
  asc,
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
import { DatabaseService } from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import { productColors, products, productSizes } from './products.tables'
import type { ProductsInput } from './catalog.input'
import { toNameSimilarity } from './catalog.utils'
import {
  ORDER_BY_SORT,
  PRODUCT_SORT,
  SEARCH_SIMILARITY,
} from './catalog.constants'
import type { ColorOfCatalogProduct } from './catalog.types'
import type { ProductRow } from './products.types'

@Injectable()
export class CatalogRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async findPage(
    input: ProductsInput,
    { limit, offset }: PageWindow,
  ): Promise<Page<ProductRow>> {
    const filter = this.toFilter(input)

    const [items, total] = await Promise.all([
      this.databaseService.db
        .select()
        .from(products)
        .where(filter)
        .orderBy(...this.toOrder(input))
        .limit(limit)
        .offset(offset),
      this.databaseService.db.$count(products, filter),
    ])

    return { items, total }
  }

  findColors(productIds: string[]): Promise<ColorOfCatalogProduct[]> {
    return this.databaseService.db
      .select({
        productId: productColors.productId,
        name: productColors.name,
        hex: productColors.hex,
      })
      .from(productColors)
      .where(inArray(productColors.productId, productIds))
      .orderBy(sql`lower(${productColors.name})`, asc(productColors.id))
  }

  async findIdsInStock(productIds: string[]): Promise<string[]> {
    const rows = await this.databaseService.db
      .selectDistinct({ productId: productColors.productId })
      .from(productColors)
      .innerJoin(productSizes, eq(productSizes.colorId, productColors.id))
      .where(
        and(
          inArray(productColors.productId, productIds),
          gt(productSizes.stock, 0),
        ),
      )

    return rows.map(({ productId }) => productId)
  }

  private toOrder({ sort, search }: ProductsInput): SQL[] {
    if (sort) return ORDER_BY_SORT[sort]

    const newestFirst = ORDER_BY_SORT[PRODUCT_SORT.NEWEST]

    if (!search) return newestFirst

    return [desc(toNameSimilarity(search)), ...newestFirst]
  }

  private toFilter(input: ProductsInput): SQL | undefined {
    const { categoryIds, materials, minPrice, maxPrice } = input
    const { isHit, isNew, hasDiscount, search } = input

    const conditions = [eq(products.isWithdrawn, false)]

    if (categoryIds?.length) {
      conditions.push(inArray(products.categoryId, categoryIds))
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
      conditions.push(gte(toNameSimilarity(search), SEARCH_SIMILARITY))
    }

    return and(...conditions, this.toColorSizeFilter(input))
  }

  private toColorSizeFilter({ colors, sizes }: ProductsInput): SQL | undefined {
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

    const pairs = this.databaseService.db
      .select({ id: productSizes.id })
      .from(productColors)
      .innerJoin(productSizes, eq(productSizes.colorId, productColors.id))
      .where(and(...conditions))

    return exists(pairs)
  }
}
