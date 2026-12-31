import { Query, Resolver } from '@nestjs/graphql'
import { Public } from '@/common/access'
import { ShopService } from '@/modules/platform/shop'
import { Delivery } from './delivery.models'

@Resolver()
export class DeliveryResolver {
  constructor(private readonly shopService: ShopService) {}

  @Public()
  @Query(() => Delivery, {
    description:
      'The ways of delivery, their prices and the open shops; open to anyone',
  })
  async delivery(): Promise<Delivery> {
    const [shops, { courierPrice, freeCourierFrom }] = await Promise.all([
      this.shopService.findOpenShops(),
      this.shopService.findSettings(),
    ])

    return { shops, courierPrice, freeCourierFrom }
  }
}
