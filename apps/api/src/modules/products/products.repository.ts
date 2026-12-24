import { Injectable } from '@nestjs/common'
import { and, asc, desc, eq, inArray, notInArray, sql } from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import { productColors, products, productSizes } from './products.tables'
import { PRODUCT_NOT_INSERTED_MESSAGE } from './products.constants'
import type {
  ColorSizeRow,
  ColorToSave,
  NewProductRow,
  ProductName,
  ProductRow,
  ProductSizeRows,
  ProductSlugRow,
  SizeRow,
} from './products.types'

@Injectable()
export class ProductsRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  findById(id: string): Promise<ProductRow[]> {
    return this.databaseService.db
      .select()
      .from(products)
      .where(eq(products.id, id))
  }

  findNames(ids: string[]): Promise<ProductName[]> {
    return this.databaseService.db
      .select({ id: products.id, name: products.name, slug: products.slug })
      .from(products)
      .where(inArray(products.id, ids))
  }

  findOnSaleBySlug(slug: string): Promise<ProductRow[]> {
    return this.databaseService.db
      .select()
      .from(products)
      .where(and(eq(products.slug, slug), eq(products.isWithdrawn, false)))
  }

  findSlugsOnSale(ids: string[]): Promise<ProductSlugRow[]> {
    return this.databaseService.db
      .select({ id: products.id, slug: products.slug })
      .from(products)
      .where(and(inArray(products.id, ids), eq(products.isWithdrawn, false)))
  }

  async findPage({ limit, offset }: PageWindow): Promise<Page<ProductRow>> {
    const [items, total] = await Promise.all([
      this.databaseService.db
        .select()
        .from(products)
        .orderBy(desc(products.createdAt), desc(products.id))
        .limit(limit)
        .offset(offset),
      this.databaseService.db.$count(products),
    ])

    return { items, total }
  }

  findColorSizes(
    productIds: string[],
    transaction?: Transaction,
  ): Promise<ColorSizeRow[]> {
    const executor = transaction ?? this.databaseService.db

    return executor
      .select({ color: productColors, size: productSizes })
      .from(productColors)
      .innerJoin(productSizes, eq(productSizes.colorId, productColors.id))
      .where(inArray(productColors.productId, productIds))
      .orderBy(
        sql`lower(${productColors.name})`,
        asc(productColors.id),
        asc(productSizes.size),
      )
  }

  findSizes(
    sizeIds: string[],
    transaction?: Transaction,
  ): Promise<ProductSizeRows[]> {
    const executor = transaction ?? this.databaseService.db

    return executor
      .select({
        product: products,
        color: productColors,
        size: productSizes,
      })
      .from(productSizes)
      .innerJoin(productColors, eq(productColors.id, productSizes.colorId))
      .innerJoin(products, eq(products.id, productColors.productId))
      .where(inArray(productSizes.id, sizeIds))
  }

  async insert(row: NewProductRow, transaction: Transaction): Promise<string> {
    const [product] = await transaction
      .insert(products)
      .values(row)
      .returning({ id: products.id })

    if (!product) throw new Error(PRODUCT_NOT_INSERTED_MESSAGE)

    return product.id
  }

  async update(
    id: string,
    changes: Partial<NewProductRow>,
    transaction: Transaction,
  ): Promise<boolean> {
    const updated = await transaction
      .update(products)
      .set({ ...changes, id })
      .where(eq(products.id, id))
      .returning({ id: products.id })

    return updated.length > 0
  }

  async removeSizes(
    ids: string[],
    transaction: Transaction,
  ): Promise<number[]> {
    await this.lockSizes(ids, transaction)

    const removed = await transaction
      .delete(productSizes)
      .where(inArray(productSizes.id, ids))
      .returning({ stock: productSizes.stock })

    return removed.map(({ stock }) => stock)
  }

  async replaceColors(
    productId: string,
    colors: ColorToSave[],
    transaction: Transaction,
  ): Promise<void> {
    const colorIds = colors.map(({ id }) => id)

    const colorRows = colors.map(({ id, name, hex }) => ({
      id,
      productId,
      name,
      hex,
    }))

    const sizeRows = colors.flatMap((color) =>
      color.sizes.map((size) => ({ colorId: color.id, size })),
    )

    const isLeftOut = and(
      eq(productColors.productId, productId),
      notInArray(productColors.id, colorIds),
    )

    await transaction.delete(productColors).where(isLeftOut)

    await transaction
      .insert(productColors)
      .values(colorRows)
      .onConflictDoUpdate({
        target: productColors.id,
        set: { name: sql`excluded.name`, hex: sql`excluded.hex` },
      })

    await transaction
      .insert(productSizes)
      .values(sizeRows)
      .onConflictDoNothing()
  }

  lockSizes(ids: string[], transaction: Transaction): Promise<SizeRow[]> {
    return transaction
      .select()
      .from(productSizes)
      .where(inArray(productSizes.id, ids))
      .orderBy(asc(productSizes.id))
      .for('no key update')
  }

  async saveStocks(rows: SizeRow[], transaction: Transaction): Promise<void> {
    await transaction
      .insert(productSizes)
      .values(rows)
      .onConflictDoUpdate({
        target: productSizes.id,
        set: { stock: sql`excluded.stock` },
      })
  }
}
