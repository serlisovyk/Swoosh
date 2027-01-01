import { Injectable, NotFoundException } from '@nestjs/common'
import { DatabaseService, type Transaction } from '@/common/database'
import { toPageWindow, type Page } from '@/common/pagination'
import { checkReadVersion, rethrowAsFieldErrors } from '@/common/validation'
import { CategoriesService } from '@/modules/catalog/categories'
import type { User } from '@/modules/identity/users'
import { ProductColorsService } from './product-colors.service'
import { ProductRatingsRepository } from './product-ratings.repository'
import { ProductsRepository } from './products.repository'
import type { AdminProductsInput } from './products-list.input'
import type {
  ProductInput,
  StockChangeInput,
  StockInput,
  UpdateProductInput,
} from './products.input'
import type { Product, ProductPhoto, ProductSize } from './products.models'
import {
  findMainPhoto,
  toChangedSizes,
  toReturnedSizes,
  toProducts,
  toSizesWithProducts,
} from './products.utils'
import {
  DRAFT_STATE,
  FIELDS_BY_CONSTRAINT,
  PRODUCT_NOT_FOUND_MESSAGE,
} from './products.constants'
import type {
  LockedSizes,
  ProductListQuery,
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
    private readonly productColorsService: ProductColorsService,
    private readonly databaseService: DatabaseService,
  ) {}

  async findBySlug(slug: string): Promise<Product> {
    const rows = await this.productsRepository.findPublishedBySlug(slug)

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

    const products = await this.loadProducts(items)

    return { items: products, total }
  }

  count(query: ProductListQuery): Promise<number> {
    return this.productsRepository.count(query)
  }

  async create(
    { colors, ...row }: ProductInput,
    author: User | null,
  ): Promise<Product> {
    const id = await this.databaseService.db
      .transaction(async (transaction) => {
        const productId = await this.productsRepository.insert(
          { ...row, ...DRAFT_STATE },
          transaction,
        )

        await this.productColorsService.save(productId, colors, transaction)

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
    { colors, photos, version, ...changes }: UpdateProductInput,
    author: User | null,
  ): Promise<Product> {
    await this.databaseService.db
      .transaction(async (transaction) => {
        const before = await this.productsJournalService.lockSnapshot(
          id,
          transaction,
        )

        if (!before) throw new NotFoundException(PRODUCT_NOT_FOUND_MESSAGE)

        if (version !== undefined) {
          checkReadVersion(before.row.version, version)
        }

        if (changes.isWithdrawn === false) {
          await this.productsRepository.dateFirstSale(id, transaction)
        }

        await this.productsRepository.update(id, changes, transaction)

        if (colors) {
          await this.productColorsService.save(id, colors, transaction)
        }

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
