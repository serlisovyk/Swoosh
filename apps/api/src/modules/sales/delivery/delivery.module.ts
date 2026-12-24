import { Module } from '@nestjs/common'
import { DeliveryResolver } from './delivery.resolver'

@Module({
  providers: [DeliveryResolver],
})
export class DeliveryModule {}
