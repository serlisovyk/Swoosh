import { Query, Resolver } from '@nestjs/graphql'
import { Public } from '@/common/access'
import {
  COURIER_PRICE,
  FREE_COURIER_FROM,
  PICKUP_SHOPS,
} from './delivery.constants'
import { Delivery } from './delivery.types'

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
