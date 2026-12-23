import { Injectable } from '@nestjs/common'
import { and, asc, eq, gt, inArray, sql } from 'drizzle-orm'
import { DatabaseService } from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import { productColors, products, productSizes } from './products.tables'
import type { ProductsInput } from './catalog.input'
import { ORDER_BY_SORT } from './catalog.constants'
import type { ColorOfCatalogProduct } from './catalog.types'
import type { ProductRow } from './products.types'

@Injectable()
export class CatalogRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async findPage(
    { sort }: ProductsInput,
    { limit, offset }: PageWindow,
  ): Promise<Page<ProductRow>> {
    const filter = eq(products.isWithdrawn, false)

    const [items, total] = await Promise.all([
      this.databaseService.db
        .select()
        .from(products)
        .where(filter)
        .orderBy(...ORDER_BY_SORT[sort])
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
}
