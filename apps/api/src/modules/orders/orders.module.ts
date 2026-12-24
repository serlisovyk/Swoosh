import { Module } from '@nestjs/common'
import { AuthModule } from '@/modules/auth'
import { CartModule } from '@/modules/cart'
import { ProductsModule } from '@/modules/products'
import { UsersModule } from '@/modules/users'
import { OrdersResolver } from './orders.resolver'
import { OrderHistoryService } from './order-history.service'
import { OrdersService } from './orders.service'
import { OrdersRepository } from './orders.repository'

@Module({
  imports: [AuthModule, CartModule, ProductsModule, UsersModule],
  providers: [
    OrdersResolver,
    OrdersService,
    OrderHistoryService,
    OrdersRepository,
  ],
})
export class OrdersModule {}
