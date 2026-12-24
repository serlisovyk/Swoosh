import { Module } from '@nestjs/common'
import { CartModule } from '@/modules/cart'
import { ProductsModule } from '@/modules/products'
import { OrdersResolver } from './orders.resolver'
import { OrdersService } from './orders.service'
import { OrdersRepository } from './orders.repository'

@Module({
  imports: [CartModule, ProductsModule],
  providers: [OrdersResolver, OrdersService, OrdersRepository],
})
export class OrdersModule {}
