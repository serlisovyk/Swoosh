import { Module } from '@nestjs/common'
import { ShopResolver } from './shop.resolver'
import { ShopService } from './shop.service'
import { ShopRepository } from './shop.repository'

@Module({
  providers: [ShopResolver, ShopService, ShopRepository],
  exports: [ShopService],
})
export class ShopModule {}
