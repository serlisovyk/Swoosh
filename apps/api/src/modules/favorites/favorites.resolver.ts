import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql'
import { CurrentUser } from '@/common/access'
import { IdArg } from '@/common/graphql'
import type { User } from '@/modules/users'
import { FavoritesService } from './favorites.service'
import { AddFavoritesInput } from './favorites.input'

@Resolver()
export class FavoritesResolver {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Query(() => [ID])
  favoriteProductIds(@CurrentUser() user: User): Promise<string[]> {
    return this.favoritesService.findProductIds(user.id)
  }

  @Mutation(() => Boolean)
  async addFavorites(
    @CurrentUser() user: User,
    @Args('input') input: AddFavoritesInput,
  ): Promise<boolean> {
    await this.favoritesService.add(user.id, input)

    return true
  }

  @Mutation(() => Boolean)
  async removeFavorite(
    @CurrentUser() user: User,
    @IdArg() id: string,
  ): Promise<boolean> {
    await this.favoritesService.remove(user.id, id)

    return true
  }
}
