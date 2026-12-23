import { Injectable } from '@nestjs/common'
import { toPageWindow, type Page } from '@/common/pagination'
import { CategoriesService } from '@/modules/categories'
import { CatalogRepository } from './catalog.repository'
import type { ProductsInput } from './catalog.input'
import { toCatalogProducts } from './catalog.utils'
import type { CatalogProduct } from './catalog.types'

@Injectable()
export class CatalogService {
  constructor(
    private readonly catalogRepository: CatalogRepository,
    private readonly categoriesService: CategoriesService,
  ) {}

  async findPage(input: ProductsInput): Promise<Page<CatalogProduct>> {
    const { items, total } = await this.catalogRepository.findPage(
      input,
      toPageWindow(input),
    )

    const productIds = items.map(({ id }) => id)
    const categoryIds = items.map(({ categoryId }) => categoryId)

    const [colors, idsInStock, categories] = await Promise.all([
      this.catalogRepository.findColors(productIds),
      this.catalogRepository.findIdsInStock(productIds),
      this.categoriesService.findByIds(categoryIds),
    ])

    const cards = toCatalogProducts(items, colors, idsInStock, categories)

    return { items: cards, total }
  }
}
