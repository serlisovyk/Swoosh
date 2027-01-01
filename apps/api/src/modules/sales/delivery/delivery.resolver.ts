import { Query, Resolver } from '@nestjs/graphql'
import { Public } from '@/common/access'
import { DeliveryService } from './delivery.service'
import { Delivery } from './delivery.models'

@Resolver()
export class DeliveryResolver {
  constructor(private readonly deliveryService: DeliveryService) {}

  @Public()
  @Query(() => Delivery, {
    description:
      'The ways of delivery, their prices and the open shops; open to anyone',
  })
  delivery(): Promise<Delivery> {
    return this.deliveryService.find()
  }
}
