import { Injectable, Logger } from '@nestjs/common'
import { JobsService } from '@/common/jobs'
import { PaymentsService } from './payments.service'
import { StripeService } from './stripe.service'
import { PaymentsRepository } from './payments.repository'
import {
  CHECK_AFTER_MS,
  CHECK_LIMIT,
  CHECK_PAYMENTS_CRON,
  CHECK_PAYMENTS_JOB,
  UNCHECKED_PAYMENT_MESSAGE,
} from './payments.constants'

@Injectable()
export class PaymentChecksService {
  private readonly logger = new Logger(PaymentChecksService.name)

  constructor(
    private readonly paymentsRepository: PaymentsRepository,
    private readonly paymentsService: PaymentsService,
    private readonly stripeService: StripeService,
    jobsService: JobsService,
  ) {
    jobsService.register({
      name: CHECK_PAYMENTS_JOB,
      cron: CHECK_PAYMENTS_CRON,
      handle: () => this.run(),
    })
  }

  private async run(): Promise<void> {
    if (!this.stripeService.isSetUp) return

    await this.checkOpenPayments()
  }

  private async checkOpenPayments(): Promise<void> {
    const before = new Date(Date.now() - CHECK_AFTER_MS)

    const open = await this.paymentsRepository.findOpenCreatedBefore(
      before,
      CHECK_LIMIT,
    )

    for (const payment of open) {
      await this.paymentsService
        .settleIfOver(payment)
        .catch((error: unknown) => {
          const { orderId } = payment

          this.logger.warn(UNCHECKED_PAYMENT_MESSAGE, { orderId }, error)
        })
    }
  }
}
