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
import { OrderTotalsService } from './order-totals.service'
import { OrdersService } from './orders.service'
import { OrderPaymentRepository } from './order-payment.repository'
import { OrderTotalsRepository } from './order-totals.repository'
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
    OrderTotalsService,
    OrdersRepository,
    OrderPaymentRepository,
    OrderTotalsRepository,
  ],
  exports: [
    OrdersService,
    OrderPaymentService,
    OrderHistoryService,
    OrderStatusService,
    OrderTotalsService,
  ],
})
export class OrdersModule {}
