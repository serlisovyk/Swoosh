import { Query, Resolver } from '@nestjs/graphql'
import { SHOP_NAME } from '@swoosh/shared'
import { ShopInfo } from './app.types'

@Resolver()
export class AppResolver {
  @Query(() => ShopInfo)
  shop(): ShopInfo {
    return { name: SHOP_NAME }
  }
}
