import { Module } from '@nestjs/common'
import { ProductsModule } from '@/modules/catalog/products'
import { PromoCodesModule } from '@/modules/sales/promo-codes'
import { CartResolver } from './cart.resolver'
import { CartCheckoutService } from './cart-checkout.service'
import { CartJoinService } from './cart-join.service'
import { CartViewService } from './cart-view.service'
import { CartService } from './cart.service'
import { CartRepository } from './cart.repository'

@Module({
  imports: [ProductsModule, PromoCodesModule],
  providers: [
    CartResolver,
    CartService,
    CartViewService,
    CartJoinService,
    CartCheckoutService,
    CartRepository,
  ],
  exports: [CartService, CartJoinService, CartCheckoutService],
})
export class CartModule {}
