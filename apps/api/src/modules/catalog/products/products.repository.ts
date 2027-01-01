import { Injectable } from '@nestjs/common'
import {
  and,
  asc,
  eq,
  inArray,
  isNotNull,
  isNull,
  notInArray,
  sql,
} from 'drizzle-orm'
import {
  DatabaseService,
  type Transaction,
  requireInsertedRow,
} from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import { productColors, products, productSizes } from './products.tables'
import type { AdminProductsInput } from './products-list.input'
import { toListFilter, toListOrder } from './products-list.utils'
import type {
  ColorSizeRow,
  ColorToSave,
  NewProductRow,
  ProductListQuery,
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

  async lockById(
    id: string,
    transaction: Transaction,
  ): Promise<ProductRow | undefined> {
    const [row] = await transaction
      .select()
      .from(products)
      .where(eq(products.id, id))
      .for('no key update')

    return row
  }

  findNames(ids: string[], transaction?: Transaction): Promise<ProductName[]> {
    const executor = transaction ?? this.databaseService.db

    return executor
      .select({ id: products.id, name: products.name, slug: products.slug })
      .from(products)
      .where(inArray(products.id, ids))
  }

  findPublishedBySlug(slug: string): Promise<ProductRow[]> {
    return this.databaseService.db
      .select()
      .from(products)
      .where(and(eq(products.slug, slug), isNotNull(products.publishedAt)))
  }

  findSlugsOnSale(ids: string[]): Promise<ProductSlugRow[]> {
    return this.databaseService.db
      .select({ id: products.id, slug: products.slug })
      .from(products)
      .where(and(inArray(products.id, ids), eq(products.isWithdrawn, false)))
  }

  async findPage(
    input: AdminProductsInput,
    { limit, offset }: PageWindow,
  ): Promise<Page<ProductRow>> {
    const filter = toListFilter(input)

    const [items, total] = await Promise.all([
      this.databaseService.db
        .select()
        .from(products)
        .where(filter)
        .orderBy(...toListOrder(input))
        .limit(limit)
        .offset(offset),
      this.databaseService.db.$count(products, filter),
    ])

    return { items, total }
  }

  count(query: ProductListQuery, transaction?: Transaction): Promise<number> {
    const executor = transaction ?? this.databaseService.db

    return executor.$count(products, toListFilter(query))
  }

  findAll(
    query: ProductListQuery,
    transaction: Transaction,
  ): Promise<ProductRow[]> {
    return transaction
      .select()
      .from(products)
      .where(toListFilter(query))
      .orderBy(...toListOrder(query))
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
    const rows = await transaction
      .insert(products)
      .values(row)
      .returning({ id: products.id })

    const { id } = requireInsertedRow(rows, 'product')

    return id
  }

  async update(
    id: string,
    changes: Partial<NewProductRow>,
    transaction: Transaction,
  ): Promise<void> {
    await transaction
      .update(products)
      .set({ ...changes, version: sql`${products.version} + 1` })
      .where(eq(products.id, id))
  }

  async dateFirstSale(id: string, transaction: Transaction): Promise<void> {
    const isNeverSold = and(eq(products.id, id), isNull(products.publishedAt))

    await transaction
      .update(products)
      .set({ publishedAt: sql`now()` })
      .where(isNeverSold)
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
