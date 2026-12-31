import { Module } from '@nestjs/common'
import { ShopModule } from '@/modules/platform/shop'
import { DeliveryResolver } from './delivery.resolver'

@Module({
  imports: [ShopModule],
  providers: [DeliveryResolver],
})
export class DeliveryModule {}
