import { Module } from '@nestjs/common'
import { AuthModule } from '@/modules/auth'
import { CartModule } from '@/modules/cart'
import { ProductsModule } from '@/modules/products'
import { PromoCodesModule } from '@/modules/promo-codes'
import { UsersModule } from '@/modules/users'
import { OrdersResolver } from './orders.resolver'
import { OrderHistoryService } from './order-history.service'
import { OrderStatusService } from './order-status.service'
import { OrdersService } from './orders.service'
import { OrdersRepository } from './orders.repository'

@Module({
  imports: [
    AuthModule,
    CartModule,
    ProductsModule,
    PromoCodesModule,
    UsersModule,
  ],
  providers: [
    OrdersResolver,
    OrdersService,
    OrderHistoryService,
    OrderStatusService,
    OrdersRepository,
  ],
  exports: [OrdersService],
})
export class OrdersModule {}
