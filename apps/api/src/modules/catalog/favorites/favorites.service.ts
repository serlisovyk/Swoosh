import { Injectable } from '@nestjs/common'
import type { Page } from '@/common/pagination'
import { CatalogService, type CatalogProduct } from '@/modules/catalog/products'
import { FavoritesRepository } from './favorites.repository'
import type { AddFavoritesInput, FavoritesInput } from './favorites.input'

@Injectable()
export class FavoritesService {
  constructor(
    private readonly favoritesRepository: FavoritesRepository,
    private readonly catalogService: CatalogService,
  ) {}

  async findPage(
    userId: string,
    input: FavoritesInput,
  ): Promise<Page<CatalogProduct>> {
    const productIds = await this.favoritesRepository.findProductIds(userId)

    return this.catalogService.findPageByIds(productIds, input)
  }

  findProductIds(userId: string): Promise<string[]> {
    return this.favoritesRepository.findProductIds(userId)
  }

  async add(userId: string, { productIds }: AddFavoritesInput): Promise<void> {
    const idsOnSale = await this.catalogService.findIdsOnSale(productIds)

    if (!idsOnSale.length) return

    await this.favoritesRepository.insert(userId, idsOnSale)
  }

  remove(userId: string, productId: string): Promise<void> {
    return this.favoritesRepository.delete(userId, productId)
  }
}
