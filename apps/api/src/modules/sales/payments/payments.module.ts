import { Module } from '@nestjs/common'
import { OrdersModule } from '@/modules/sales/orders'
import { PaymentsResolver } from './payments.resolver'
import { PaymentsController } from './payments.controller'
import { PaymentChecksService } from './payment-checks.service'
import { PaymentEventsService } from './payment-events.service'
import { PaymentsService } from './payments.service'
import { RefundChecksService } from './refund-checks.service'
import { RefundsService } from './refunds.service'
import { PaymentsRepository } from './payments.repository'
import { StripeService } from './stripe'

@Module({
  imports: [OrdersModule],
  controllers: [PaymentsController],
  providers: [
    PaymentsResolver,
    PaymentsService,
    PaymentEventsService,
    PaymentChecksService,
    RefundsService,
    RefundChecksService,
    PaymentsRepository,
    StripeService,
  ],
})
export class PaymentsModule {}
