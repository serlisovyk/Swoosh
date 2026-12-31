import { Module } from '@nestjs/common'
import { ProductsModule } from '@/modules/catalog/products'
import { AuthModule } from '@/modules/identity/auth'
import { UsersModule } from '@/modules/identity/users'
import { ShopModule } from '@/modules/platform/shop'
import { CartModule } from '@/modules/sales/cart'
import { PromoCodesModule } from '@/modules/sales/promo-codes'
import { OrdersResolver } from './orders.resolver'
import { OrderHistoryService } from './order-history.service'
import { OrderNoteService } from './order-note.service'
import { OrderPaymentService } from './order-payment.service'
import { OrderStatusService } from './order-status.service'
import { OrdersService } from './orders.service'
import { OrderPaymentRepository } from './order-payment.repository'
import { OrdersRepository } from './orders.repository'
import { OrderCsvService } from './csv'

@Module({
  imports: [
    AuthModule,
    CartModule,
    ProductsModule,
    PromoCodesModule,
    ShopModule,
    UsersModule,
  ],
  providers: [
    OrdersResolver,
    OrdersService,
    OrderHistoryService,
    OrderCsvService,
    OrderStatusService,
    OrderNoteService,
    OrderPaymentService,
    OrdersRepository,
    OrderPaymentRepository,
  ],
  exports: [
    OrdersService,
    OrderPaymentService,
    OrderHistoryService,
    OrderStatusService,
  ],
})
export class OrdersModule {}
