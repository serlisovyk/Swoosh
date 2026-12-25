import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql'
import { CurrentUser } from '@/common/access'
import { IdArg } from '@/common/graphql'
import type { Page } from '@/common/pagination'
import { CatalogPage, type CatalogProduct } from '@/modules/catalog/products'
import type { User } from '@/modules/identity/users'
import { FavoritesService } from './favorites.service'
import { AddFavoritesInput, FavoritesInput } from './favorites.input'

@Resolver()
export class FavoritesResolver {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Query(() => CatalogPage)
  favorites(
    @CurrentUser() { id: userId }: User,
    @Args('input') input: FavoritesInput,
  ): Promise<Page<CatalogProduct>> {
    return this.favoritesService.findPage(userId, input)
  }

  @Query(() => [ID])
  favoriteProductIds(@CurrentUser() { id: userId }: User): Promise<string[]> {
    return this.favoritesService.findProductIds(userId)
  }

  @Mutation(() => Boolean)
  async addFavorites(
    @CurrentUser() { id: userId }: User,
    @Args('input') input: AddFavoritesInput,
  ): Promise<boolean> {
    await this.favoritesService.add(userId, input)

    return true
  }

  @Mutation(() => Boolean)
  async removeFavorite(
    @CurrentUser() { id: userId }: User,
    @IdArg() id: string,
  ): Promise<boolean> {
    await this.favoritesService.remove(userId, id)

    return true
  }
}
