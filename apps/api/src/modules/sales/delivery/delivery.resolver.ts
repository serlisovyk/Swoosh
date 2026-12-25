import { Query, Resolver } from '@nestjs/graphql'
import { Public } from '@/common/access'
import { Delivery } from './delivery.models'
import {
  COURIER_PRICE,
  FREE_COURIER_FROM,
  PICKUP_SHOPS,
} from './delivery.constants'

@Resolver()
export class DeliveryResolver {
  @Public()
  @Query(() => Delivery)
  delivery(): Delivery {
    return {
      shops: PICKUP_SHOPS,
      courierPrice: COURIER_PRICE,
      freeCourierFrom: FREE_COURIER_FROM,
    }
  }
}
