import { Module } from '@nestjs/common'
import { ProductsModule } from '@/modules/catalog/products'
import { PromoCodesModule } from '@/modules/sales/promo-codes'
import { CartResolver } from './cart.resolver'
import { CartService } from './cart.service'
import { CartRepository } from './cart.repository'

@Module({
  imports: [ProductsModule, PromoCodesModule],
  providers: [CartResolver, CartService, CartRepository],
  exports: [CartService],
})
export class CartModule {}
