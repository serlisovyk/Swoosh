import { Injectable } from '@nestjs/common'
import type { Transaction } from '@/common/database'
import { CategoriesService } from '@/modules/catalog/categories'
import type { User } from '@/modules/identity/users'
import { JournalService } from '@/modules/platform/journal'
import { ProductsRepository } from '../products.repository'
import type { ProductInput, StockChangeInput } from '../products.input'
import { ProductPhotosRepository } from '../photos'
import {
  toCreationEntry,
  toChangeEntry,
  toStockEntries,
} from './products-journal.utils'
import type { ProductSnapshot } from './products-journal.types'

@Injectable()
export class ProductsJournalService {
  constructor(
    private readonly productsRepository: ProductsRepository,
    private readonly productPhotosRepository: ProductPhotosRepository,
    private readonly categoriesService: CategoriesService,
    private readonly journalService: JournalService,
  ) {}

  async lockSnapshot(
    id: string,
    transaction: Transaction,
  ): Promise<ProductSnapshot | undefined> {
    const row = await this.productsRepository.lockById(id, transaction)

    if (!row) return

    const colors = await this.productsRepository.findColorSizes(
      [id],
      transaction,
    )
    const photos = await this.productPhotosRepository.findByProductIds(
      [id],
      transaction,
    )

    return { row, colors, photos }
  }

  recordCreation(
    id: string,
    input: Omit<ProductInput, 'colors'>,
    author: User | null,
    transaction: Transaction,
  ): Promise<void> {
    return this.journalService.add(
      toCreationEntry(id, input),
      author,
      transaction,
    )
  }

  async recordStock(
    changes: StockChangeInput[],
    author: User | null,
    transaction: Transaction,
  ): Promise<void> {
    const moved = changes.filter(({ change }) => change !== 0)

    if (moved.length === 0) return

    const sizes = await this.productsRepository.findSizes(
      moved.map(({ sizeId }) => sizeId),
      transaction,
    )

    const entries = toStockEntries(moved, sizes)

    await this.journalService.addMany(entries, author, transaction)
  }

  async recordChanges(
    before: ProductSnapshot,
    author: User | null,
    transaction: Transaction,
  ): Promise<void> {
    const after = await this.lockSnapshot(before.row.id, transaction)

    if (!after) return

    const categories = await this.categoriesService.findByIds(
      [before.row.categoryId, after.row.categoryId],
      transaction,
    )

    const entry = toChangeEntry(before, after, categories)

    if (entry) await this.journalService.add(entry, author, transaction)
  }
}
