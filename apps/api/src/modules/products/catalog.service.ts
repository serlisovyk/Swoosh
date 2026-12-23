import { Injectable } from '@nestjs/common'
import { toPageWindow, type Page } from '@/common/pagination'
import { CategoriesService } from '@/modules/categories'
import { ProductPhotosService } from './product-photos.service'
import { CatalogRepository } from './catalog.repository'
import type { ProductsInput } from './catalog.input'
import { toCatalogProducts } from './catalog.utils'
import type { CatalogProduct, ProductFilters } from './catalog.types'

@Injectable()
export class CatalogService {
  constructor(
    private readonly catalogRepository: CatalogRepository,
    private readonly categoriesService: CategoriesService,
    private readonly productPhotosService: ProductPhotosService,
  ) {}

  async findPage(input: ProductsInput): Promise<Page<CatalogProduct>> {
    const { items, total } = await this.catalogRepository.findPage(
      input,
      toPageWindow(input),
    )

    const productIds = items.map(({ id }) => id)
    const categoryIds = items.map(({ categoryId }) => categoryId)

    const [colors, photos, idsInStock, categories] = await Promise.all([
      this.catalogRepository.findColors(productIds),
      this.productPhotosService.findByProductIds(productIds),
      this.catalogRepository.findIdsInStock(productIds),
      this.categoriesService.findByIds(categoryIds),
    ])

    const cards = toCatalogProducts(items, {
      colors,
      photos,
      idsInStock,
      categories,
    })

    return { items: cards, total }
  }

  async findFilters(): Promise<ProductFilters> {
    const [allCategories, categoryIds, sizes, colors, materials, priceRange] =
      await Promise.all([
        this.categoriesService.findAll(),
        this.catalogRepository.findCategoryIds(),
        this.catalogRepository.findSizesInStock(),
        this.catalogRepository.findColorNames(),
        this.catalogRepository.findMaterials(),
        this.catalogRepository.findPriceRange(),
      ])

    const categories = allCategories.filter(({ id }) =>
      categoryIds.includes(id),
    )

    return { categories, sizes, colors, materials, ...priceRange }
  }
}
