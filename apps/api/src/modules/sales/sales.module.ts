import { Module } from '@nestjs/common'
import { CartModule } from '@/modules/sales/cart'
import { CustomersModule } from '@/modules/sales/customers'
import { DeliveryModule } from '@/modules/sales/delivery'
import { OrdersModule } from '@/modules/sales/orders'
import { PaymentsModule } from '@/modules/sales/payments'
import { PromoCodesModule } from '@/modules/sales/promo-codes'

@Module({
  imports: [
    DeliveryModule,
    CartModule,
    PromoCodesModule,
    OrdersModule,
    PaymentsModule,
    CustomersModule,
  ],
})
export class SalesModule {}
