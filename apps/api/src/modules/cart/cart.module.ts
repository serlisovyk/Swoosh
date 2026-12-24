import { Module } from '@nestjs/common'
import { ProductsModule } from '@/modules/products'
import { PromoCodesModule } from '@/modules/promo-codes'
import { CartResolver } from './cart.resolver'
import { CartService } from './cart.service'
import { CartRepository } from './cart.repository'

@Module({
  imports: [ProductsModule, PromoCodesModule],
  providers: [CartResolver, CartService, CartRepository],
  exports: [CartService],
})
export class CartModule {}
