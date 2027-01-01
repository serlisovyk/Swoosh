import { Module } from '@nestjs/common'
import { ShopModule } from '@/modules/platform/shop'
import { DeliveryResolver } from './delivery.resolver'
import { DeliveryService } from './delivery.service'

@Module({
  imports: [ShopModule],
  providers: [DeliveryResolver, DeliveryService],
})
export class DeliveryModule {}
