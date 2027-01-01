import { Injectable } from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import {
  DatabaseService,
  SNAPSHOT_READ,
  type Transaction,
} from '@/common/database'
import { ValidationException } from '@/common/validation'
import { CategoriesService } from '@/modules/catalog/categories'
import { CSV_ROWS_MAX } from '@/shared/constants'
import type { CsvSeparator } from '@/shared/types'
import { ProductsRepository } from '../products.repository'
import type { AdminProductsCsvInput } from '../products-list.input'
import type { ProductsCsvData } from '../products.types'
import { toProductsCsv } from './product-csv.utils'

@Injectable()
export class ProductCsvService {
  constructor(
    private readonly productsRepository: ProductsRepository,
    private readonly categoriesService: CategoriesService,
    private readonly databaseService: DatabaseService,
  ) {}

  async toCsv(
    input: AdminProductsCsvInput,
    separator: CsvSeparator,
  ): Promise<string> {
    const csvData = await this.databaseService.db.transaction(
      (transaction) => this.readAll(input, transaction),
      SNAPSHOT_READ,
    )

    return toProductsCsv(csvData, separator)
  }

  private async readAll(
    input: AdminProductsCsvInput,
    transaction: Transaction,
  ): Promise<ProductsCsvData> {
    const total = await this.productsRepository.count(input, transaction)

    if (total > CSV_ROWS_MAX) {
      throw new ValidationException({ input: FIELD_ERROR_CODE.TOO_LONG })
    }

    const products = await this.productsRepository.findAll(input, transaction)

    const productIds = products.map(({ id }) => id)
    const categoryIds = new Set(products.map(({ categoryId }) => categoryId))

    const colorSizes = await this.productsRepository.findColorSizes(
      productIds,
      transaction,
    )

    const categories = await this.categoriesService.findByIds(
      [...categoryIds],
      transaction,
    )

    return { products, colorSizes, categories }
  }
}
