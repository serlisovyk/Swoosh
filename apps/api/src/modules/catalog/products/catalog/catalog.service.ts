import { Injectable } from '@nestjs/common'
import {
  toPageWindow,
  type Page,
  type PaginationInput,
} from '@/common/pagination'
import { CategoriesService } from '@/modules/catalog/categories'
import { ProductRatingsRepository } from '../product-ratings.repository'
import type { ProductRow } from '../products.types'
import { ProductPhotosService } from '../photos'
import { CatalogRepository } from './catalog.repository'
import type { ProductsInput } from './catalog.input'
import type { CatalogProduct, ProductFilters } from './catalog.models'
import { toCatalogProducts, toOfferedGenders } from './catalog.utils'

@Injectable()
export class CatalogService {
  constructor(
    private readonly catalogRepository: CatalogRepository,
    private readonly categoriesService: CategoriesService,
    private readonly productPhotosService: ProductPhotosService,
    private readonly productRatingsRepository: ProductRatingsRepository,
  ) {}

  async findPage(input: ProductsInput): Promise<Page<CatalogProduct>> {
    const { items, total } = await this.catalogRepository.findPage(
      input,
      toPageWindow(input),
    )

    const cards = await this.loadCards(items)

    return { items: cards, total }
  }

  async findIdsOnSale(ids: string[]): Promise<string[]> {
    const rows = await this.catalogRepository.findOnSaleByIds(ids)

    return rows.map(({ id }) => id)
  }

  async findPageByIds(
    ids: string[],
    input: PaginationInput,
  ): Promise<Page<CatalogProduct>> {
    const uniqueIds = [...new Set(ids.map((id) => id.toLowerCase()))]

    const rows = await this.catalogRepository.findOnSaleByIds(uniqueIds)

    const rowById = new Map(rows.map((row) => [row.id, row]))
    const orderedRows = uniqueIds.flatMap((id) => rowById.get(id) ?? [])

    const { limit, offset } = toPageWindow(input)
    const rowsOfPage = orderedRows.slice(offset, offset + limit)

    const items = await this.loadCards(rowsOfPage)

    return { items, total: orderedRows.length }
  }

  async findFilters(): Promise<ProductFilters> {
    const [
      allCategories,
      categoryIds,
      storedGenders,
      sizes,
      colors,
      materials,
      priceRange,
    ] = await Promise.all([
      this.categoriesService.findAll(),
      this.catalogRepository.findCategoryIds(),
      this.catalogRepository.findGenders(),
      this.catalogRepository.findSizesInStock(),
      this.catalogRepository.findColorNames(),
      this.catalogRepository.findMaterials(),
      this.catalogRepository.findPriceRange(),
    ])

    const categories = allCategories.filter(({ id }) =>
      categoryIds.includes(id),
    )

    const genders = toOfferedGenders(storedGenders)

    return { categories, genders, sizes, colors, materials, ...priceRange }
  }

  private async loadCards(rows: ProductRow[]): Promise<CatalogProduct[]> {
    const productIds = rows.map(({ id }) => id)
    const categoryIds = rows.map(({ categoryId }) => categoryId)

    const parts = await Promise.all([
      this.catalogRepository.findColors(productIds),
      this.productPhotosService.findByProductIds(productIds),
      this.catalogRepository.findIdsInStock(productIds),
      this.categoriesService.findByIds(categoryIds),
      this.productRatingsRepository.findCounts(productIds),
    ])

    const [colors, photos, idsInStock, categories, ratingCounts] = parts

    return toCatalogProducts(rows, {
      colors,
      photos,
      idsInStock,
      categories,
      ratingCounts,
    })
  }
}
