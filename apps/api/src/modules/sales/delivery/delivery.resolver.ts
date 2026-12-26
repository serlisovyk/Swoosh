import { Query, Resolver } from '@nestjs/graphql'
import { PICKUP_SHOPS } from '@swoosh/shared'
import { Public } from '@/common/access'
import { Delivery } from './delivery.models'
import { COURIER_PRICE, FREE_COURIER_FROM } from './delivery.constants'

@Resolver()
export class DeliveryResolver {
  @Public()
  @Query(() => Delivery, {
    description: 'The ways of delivery and their prices; open to anyone',
  })
  delivery(): Delivery {
    return {
      shops: PICKUP_SHOPS,
      courierPrice: COURIER_PRICE,
      freeCourierFrom: FREE_COURIER_FROM,
    }
  }
}
