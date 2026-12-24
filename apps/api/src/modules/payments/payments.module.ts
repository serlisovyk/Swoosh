import { Module } from '@nestjs/common'
import { OrdersModule } from '@/modules/orders'
import { PaymentsResolver } from './payments.resolver'
import { PaymentsController } from './payments.controller'
import { PaymentEventsService } from './payment-events.service'
import { PaymentsService } from './payments.service'
import { RefundsService } from './refunds.service'
import { StripeService } from './stripe.service'
import { PaymentsRepository } from './payments.repository'

@Module({
  imports: [OrdersModule],
  controllers: [PaymentsController],
  providers: [
    PaymentsResolver,
    PaymentsService,
    PaymentEventsService,
    RefundsService,
    PaymentsRepository,
    StripeService,
  ],
})
export class PaymentsModule {}
