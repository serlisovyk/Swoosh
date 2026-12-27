import { Injectable, Logger } from '@nestjs/common'
import { JobsService } from '@/common/jobs'
import { OrderPaymentService } from '@/modules/sales/orders'
import { RefundsService } from './refunds.service'
import { PaymentsRepository } from './payments.repository'
import {
  CHECK_AFTER_MS,
  CHECK_LIMIT,
  CHECK_REFUNDS_CRON,
  CHECK_REFUNDS_JOB,
} from './payments.constants'
import { StripeService } from './stripe'

@Injectable()
export class RefundChecksService {
  private readonly logger = new Logger(RefundChecksService.name)

  constructor(
    private readonly paymentsRepository: PaymentsRepository,
    private readonly refundsService: RefundsService,
    private readonly stripeService: StripeService,
    private readonly orderPaymentService: OrderPaymentService,
    jobsService: JobsService,
  ) {
    jobsService.register({
      name: CHECK_REFUNDS_JOB,
      cron: CHECK_REFUNDS_CRON,
      handle: () => this.run(),
    })
  }

  private async run(): Promise<void> {
    if (!this.stripeService.isSetUp) return

    const before = new Date(Date.now() - CHECK_AFTER_MS)

    const orderIds = await this.orderPaymentService.findRefundingIds(
      before,
      CHECK_LIMIT,
    )

    for (const orderId of orderIds) {
      await this.check(orderId).catch((error: unknown) => {
        this.logger.warn('A refund was not checked', { orderId }, error)
      })
    }
  }

  private async check(orderId: string): Promise<void> {
    await this.orderPaymentService.savePaymentStatusCheck(orderId)

    const payment = await this.paymentsRepository.findPaid(orderId)

    if (!payment?.paymentIntentId) return

    await this.refundsService.sync(payment.paymentIntentId)
  }
}
