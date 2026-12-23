import { Module } from '@nestjs/common'
import { ProductsModule } from '@/modules/products'
import { CartResolver } from './cart.resolver'
import { CartService } from './cart.service'
import { CartRepository } from './cart.repository'

@Module({
  imports: [ProductsModule],
  providers: [CartResolver, CartService, CartRepository],
})
export class CartModule {}
