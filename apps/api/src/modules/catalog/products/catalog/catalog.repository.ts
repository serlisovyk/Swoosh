import { Injectable } from '@nestjs/common'
import {
  and,
  asc,
  desc,
  eq,
  exists,
  getColumns,
  gt,
  gte,
  inArray,
  isNotNull,
  isNull,
  lte,
  max,
  min,
  sql,
  type SQL,
} from 'drizzle-orm'
import { DatabaseService } from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import { ProductRatingsRepository } from '../product-ratings.repository'
import { productColors, products, productSizes } from '../products.tables'
import type { ProductGender } from '../products.enums'
import type { ProductRow } from '../products.types'
import type { ProductsInput } from './catalog.input'
import { toNameSimilarity } from './catalog.utils'
import { PRODUCT_SORT } from './catalog.enums'
import {
  FILTER_OPTIONS_MAX,
  GENDERS_BY_FILTER,
  ORDER_BY_SORT,
  SEARCH_SIMILARITY,
} from './catalog.constants'
import type { ColorOfCatalogProduct, PriceRange } from './catalog.types'

@Injectable()
export class CatalogRepository {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly productRatingsRepository: ProductRatingsRepository,
  ) {}

  async findPage(
    input: ProductsInput,
    window: PageWindow,
  ): Promise<Page<ProductRow>> {
    const filter = this.toFilter(input)

    const [items, total] = await Promise.all([
      input.sort === PRODUCT_SORT.RATING_DESC
        ? this.findRowsByRating(filter, window)
        : this.findRows(input, filter, window),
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

  findOnSaleByIds(ids: string[]): Promise<ProductRow[]> {
    return this.databaseService.db
      .select()
      .from(products)
      .where(and(inArray(products.id, ids), eq(products.isWithdrawn, false)))
  }

  async findCategoryIds(): Promise<string[]> {
    const rows = await this.databaseService.db
      .selectDistinct({ categoryId: products.categoryId })
      .from(products)
      .where(eq(products.isWithdrawn, false))

    return rows.map(({ categoryId }) => categoryId)
  }

  async findGenders(): Promise<ProductGender[]> {
    const rows = await this.databaseService.db
      .selectDistinct({ gender: products.gender })
      .from(products)
      .where(eq(products.isWithdrawn, false))

    return rows.map(({ gender }) => gender)
  }

  async findSizesInStock(): Promise<number[]> {
    const rows = await this.databaseService.db
      .selectDistinct({ size: productSizes.size })
      .from(products)
      .innerJoin(productColors, eq(productColors.productId, products.id))
      .innerJoin(productSizes, eq(productSizes.colorId, productColors.id))
      .where(and(eq(products.isWithdrawn, false), gt(productSizes.stock, 0)))
      .orderBy(asc(productSizes.size))

    return rows.map(({ size }) => size)
  }

  async findColorNames(): Promise<string[]> {
    const loweredName = sql`lower(${productColors.name})`

    const rows = await this.databaseService.db
      .selectDistinctOn([loweredName], { name: productColors.name })
      .from(products)
      .innerJoin(productColors, eq(productColors.productId, products.id))
      .where(eq(products.isWithdrawn, false))
      .orderBy(loweredName, asc(productColors.name))
      .limit(FILTER_OPTIONS_MAX)

    return rows.map(({ name }) => name)
  }

  async findMaterials(): Promise<string[]> {
    const loweredMaterial = sql`lower(${products.material})`

    const rows = await this.databaseService.db
      .selectDistinctOn([loweredMaterial], {
        material: sql<string>`${products.material}`,
      })
      .from(products)
      .where(and(eq(products.isWithdrawn, false), isNotNull(products.material)))
      .orderBy(loweredMaterial, asc(products.material))
      .limit(FILTER_OPTIONS_MAX)

    return rows.map(({ material }) => material)
  }

  async findPriceRange(): Promise<PriceRange> {
    const [range] = await this.databaseService.db
      .select({
        minPrice: min(products.price),
        maxPrice: max(products.price),
      })
      .from(products)
      .where(eq(products.isWithdrawn, false))

    const minPrice = range?.minPrice ?? null
    const maxPrice = range?.maxPrice ?? null

    return { minPrice, maxPrice }
  }

  private findRows(
    input: ProductsInput,
    filter: SQL | undefined,
    { limit, offset }: PageWindow,
  ): Promise<ProductRow[]> {
    return this.databaseService.db
      .select()
      .from(products)
      .where(filter)
      .orderBy(...this.toOrder(input))
      .limit(limit)
      .offset(offset)
  }

  private findRowsByRating(
    filter: SQL | undefined,
    { limit, offset }: PageWindow,
  ): Promise<ProductRow[]> {
    const totals = this.productRatingsRepository.toTotals()

    return this.databaseService.db
      .select(getColumns(products))
      .from(products)
      .leftJoin(totals, eq(totals.productId, products.id))
      .where(filter)
      .orderBy(
        sql`${totals.average} desc nulls last`,
        sql`${totals.total} desc nulls last`,
        ...ORDER_BY_SORT[PRODUCT_SORT.RATING_DESC],
      )
      .limit(limit)
      .offset(offset)
  }

  private toOrder({ sort, search }: ProductsInput): SQL[] {
    if (sort) return ORDER_BY_SORT[sort]

    const newestFirst = ORDER_BY_SORT[PRODUCT_SORT.NEWEST]

    if (!search) return newestFirst

    return [desc(toNameSimilarity(search)), ...newestFirst]
  }

  private toFilter(input: ProductsInput): SQL | undefined {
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
