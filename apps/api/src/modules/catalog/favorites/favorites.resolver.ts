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

  @Query(() => CatalogPage, {
    description:
      'The cards of the favorites of the signed-in user that are on sale, the last added first',
  })
  favorites(
    @CurrentUser() { id: userId }: User,
    @Args('input', { description: 'The page to read' }) input: FavoritesInput,
  ): Promise<Page<CatalogProduct>> {
    return this.favoritesService.findPage(userId, input)
  }

  @Query(() => [ID], {
    description:
      'The ids of the favorites of the signed-in user, withdrawn products included, the last added first, at most 200',
  })
  favoriteProductIds(@CurrentUser() { id: userId }: User): Promise<string[]> {
    return this.favoritesService.findProductIds(userId)
  }

  @Mutation(() => Boolean, {
    description:
      'Adds products to the favorites; one already there counts as added last',
  })
  async addFavorites(
    @CurrentUser() { id: userId }: User,
    @Args('input', { description: 'The products to add' })
    input: AddFavoritesInput,
  ): Promise<boolean> {
    await this.favoritesService.add(userId, input)

    return true
  }

  @Mutation(() => Boolean, {
    description:
      'Takes the product with this id out of the favorites; one that is not there changes nothing',
  })
  async removeFavorite(
    @CurrentUser() { id: userId }: User,
    @IdArg() id: string,
  ): Promise<boolean> {
    await this.favoritesService.remove(userId, id)

    return true
  }
}
