import { Query, Resolver } from '@nestjs/graphql'
import { Public } from '@/common/access'
import { ShopService } from './shop.service'
import { AdminPickupShop, ShopContacts } from './shop.models'

@Resolver()
export class ShopResolver {
  constructor(private readonly shopService: ShopService) {}

  @Public()
  @Query(() => ShopContacts, {
    description: 'The phone and the email of the shop; open to anyone',
  })
  shopContacts(): Promise<ShopContacts> {
    return this.shopService.findSettings()
  }

  @Public()
  @Query(() => [AdminPickupShop], {
    description:
      'Every shop for a pickup, also the closed ones, the oldest first; open to anyone',
  })
  adminPickupShops(): Promise<AdminPickupShop[]> {
    return this.shopService.findShops()
  }
}
