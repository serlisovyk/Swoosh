import { randomUUID } from 'node:crypto'
import { Injectable, NotFoundException } from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { DatabaseService, type Transaction } from '@/common/database'
import { toPageWindow, type Page } from '@/common/pagination'
import { rethrowAsFieldErrors, ValidationException } from '@/common/validation'
import { CategoriesService } from '@/modules/catalog/categories'
import type { User } from '@/modules/identity/users'
import { ProductRatingsRepository } from './product-ratings.repository'
import { ProductsRepository } from './products.repository'
import type {
  AdminProductsInput,
  ColorInput,
  ProductInput,
  StockChangeInput,
  StockInput,
  UpdateProductInput,
} from './products.input'
import type { Product, ProductPhoto, ProductSize } from './products.models'
import {
  findLeftOutSizeIds,
  findMainPhoto,
  toChangedSizes,
  toReturnedSizes,
  toProducts,
  toSizesWithProducts,
} from './products.utils'
import {
  FIELDS_BY_CONSTRAINT,
  PRODUCT_NOT_FOUND_MESSAGE,
} from './products.constants'
import type {
  LockedSizes,
  ProductName,
  ProductRow,
  ReturnedStock,
  SizeWithProduct,
  TakenStock,
} from './products.types'
import { ProductsJournalService } from './journal'
import { ProductPhotosService } from './photos'

@Injectable()
export class ProductsService {
  constructor(
    private readonly productsRepository: ProductsRepository,
    private readonly categoriesService: CategoriesService,
    private readonly productPhotosService: ProductPhotosService,
    private readonly productRatingsRepository: ProductRatingsRepository,
    private readonly productsJournalService: ProductsJournalService,
    private readonly databaseService: DatabaseService,
  ) {}

  async findBySlug(slug: string): Promise<Product> {
    const rows = await this.productsRepository.findBySlug(slug)

    return this.loadFirstProduct(rows)
  }

  async findById(id: string): Promise<Product> {
    const rows = await this.productsRepository.findById(id)

    return this.loadFirstProduct(rows)
  }

  findNames(ids: string[], transaction?: Transaction): Promise<ProductName[]> {
    return this.productsRepository.findNames(ids, transaction)
  }

  async findSizes(sizeIds: string[]): Promise<SizeWithProduct[]> {
    const rows = await this.productsRepository.findSizes(sizeIds)

    const productIds = rows.map(({ product }) => product.id)

    const photos = await this.productPhotosService.findByProductIds(productIds)

    return toSizesWithProducts(rows, photos)
  }

  async findMainPhotos(
    productIds: string[],
  ): Promise<Map<string, ProductPhoto | null>> {
    const photos = await this.productPhotosService.findByProductIds(productIds)

    return new Map(productIds.map((id) => [id, findMainPhoto(photos, id)]))
  }

  async findSlugsOnSale(productIds: string[]): Promise<Map<string, string>> {
    const rows = await this.productsRepository.findSlugsOnSale(productIds)

    return new Map(rows.map(({ id, slug }) => [id, slug]))
  }

  async lockSizes(
    sizeIds: string[],
    transaction: Transaction,
  ): Promise<LockedSizes> {
    await this.productsRepository.lockSizes(sizeIds, transaction)

    const rows = await this.productsRepository.findSizes(sizeIds, transaction)

    const productIdBySizeId = new Map(
      rows.map(({ product, size }) => [size.id, product.id]),
    )

    return { sizes: toSizesWithProducts(rows, []), productIdBySizeId }
  }

  async takeStock(
    taken: TakenStock[],
    transaction: Transaction,
  ): Promise<void> {
    const changes = taken.map(({ sizeId, quantity }) => ({
      sizeId,
      change: -quantity,
    }))

    await this.applyStockChanges(changes, transaction)
  }

  async returnStock(
    returned: ReturnedStock[],
    transaction: Transaction,
  ): Promise<void> {
    const sizeIds = returned.flatMap(({ sizeId }) => (sizeId ? [sizeId] : []))

    const rows = await this.productsRepository.lockSizes(sizeIds, transaction)

    if (rows.length === 0) return

    const changedRows = toReturnedSizes(rows, returned)

    await this.productsRepository.saveStocks(changedRows, transaction)
  }

  async findPage(input: AdminProductsInput): Promise<Page<Product>> {
    const { items, total } = await this.productsRepository.findPage(
      input,
      toPageWindow(input),
    )

    return { items: await this.loadProducts(items), total }
  }

  async create(
    { colors, ...row }: ProductInput,
    author: User | null,
  ): Promise<Product> {
    const id = await this.databaseService.db
      .transaction(async (transaction) => {
        const productId = await this.productsRepository.insert(row, transaction)

        await this.saveColors(productId, colors, transaction)

        await this.productsJournalService.recordCreation(
          productId,
          row,
          author,
          transaction,
        )

        return productId
      })
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))

    return this.findById(id)
  }

  async update(
    id: string,
    { colors, photos, ...changes }: UpdateProductInput,
    author: User | null,
  ): Promise<Product> {
    await this.databaseService.db
      .transaction(async (transaction) => {
        const before = await this.productsJournalService.lockSnapshot(
          id,
          transaction,
        )

        if (!before) throw new NotFoundException(PRODUCT_NOT_FOUND_MESSAGE)

        await this.productsRepository.update(id, changes, transaction)

        if (colors) await this.saveColors(id, colors, transaction)

        if (photos) {
          await this.productPhotosService.save(id, photos, transaction)
        }

        await this.productsJournalService.recordChanges(
          before,
          author,
          transaction,
        )
      })
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))

    return this.findById(id)
  }

  changeStock(
    { changes }: StockInput,
    author: User | null,
  ): Promise<ProductSize[]> {
    return this.databaseService.db.transaction(async (transaction) => {
      const sizes = await this.applyStockChanges(changes, transaction)

      await this.productsJournalService.recordStock(
        changes,
        author,
        transaction,
      )

      return sizes
    })
  }

  private async applyStockChanges(
    changes: StockChangeInput[],
    transaction: Transaction,
  ): Promise<ProductSize[]> {
    const sizeIds = changes.map(({ sizeId }) => sizeId)

    const rows = await this.productsRepository.lockSizes(sizeIds, transaction)

    const changedRows = toChangedSizes(rows, changes)

    await this.productsRepository.saveStocks(changedRows, transaction)

    return changedRows
  }

  private async saveColors(
    productId: string,
    colors: ColorInput[],
    transaction: Transaction,
  ): Promise<void> {
    const savedRows = await this.productsRepository.findColorSizes(
      [productId],
      transaction,
    )

    const ownIds = savedRows.map(({ color }) => color.id)

    const keptIds = colors.flatMap(({ id }) => (id ? [id] : []))

    const isEachOwn = keptIds.every((id) => ownIds.includes(id))
    const isEachOnce = new Set(keptIds).size === keptIds.length

    if (!isEachOwn || !isEachOnce) {
      throw new ValidationException({ colors: FIELD_ERROR_CODE.INVALID })
    }

    const colorsToSave = colors.map(({ id, name, hex, sizes }) => ({
      id: id ?? randomUUID(),
      name,
      hex,
      sizes,
    }))

    const removedStocks = await this.productsRepository.removeSizes(
      findLeftOutSizeIds(savedRows, colorsToSave),
      transaction,
    )

    if (removedStocks.some((stock) => stock > 0)) {
      throw new ValidationException({ colors: FIELD_ERROR_CODE.INVALID })
    }

    await this.productsRepository.replaceColors(
      productId,
      colorsToSave,
      transaction,
    )
  }

  private async loadFirstProduct(rows: ProductRow[]): Promise<Product> {
    const [product] = await this.loadProducts(rows)

    if (!product) throw new NotFoundException(PRODUCT_NOT_FOUND_MESSAGE)

    return product
  }

  private async loadProducts(rows: ProductRow[]): Promise<Product[]> {
    const productIds = rows.map(({ id }) => id)
    const categoryIds = rows.map(({ categoryId }) => categoryId)

    const [colorSizes, categories, photos, ratingCounts] = await Promise.all([
      this.productsRepository.findColorSizes(productIds),
      this.categoriesService.findByIds(categoryIds),
      this.productPhotosService.findByProductIds(productIds),
      this.productRatingsRepository.findCounts(productIds),
    ])

    return toProducts(rows, colorSizes, categories, photos, ratingCounts)
  }
}
