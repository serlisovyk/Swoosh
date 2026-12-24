import { Injectable, Logger } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { JobsService } from '@/common/jobs'
import { OrderPaymentService } from '@/modules/sales/orders'
import { PaymentsService } from './payments.service'
import { StripeService } from './stripe.service'
import { PaymentsRepository } from './payments.repository'
import { isPayable } from './payments.utils'
import {
  CHECK_AFTER_MS,
  CHECK_LIMIT,
  CHECK_PAYMENTS_CRON,
  CHECK_PAYMENTS_JOB,
  PAYMENT_WAIT_MS,
  UNCANCELLED_ORDER_MESSAGE,
  UNCHECKED_PAYMENT_MESSAGE,
} from './payments.constants'

@Injectable()
export class PaymentChecksService {
  private readonly logger = new Logger(PaymentChecksService.name)

  constructor(
    private readonly paymentsRepository: PaymentsRepository,
    private readonly paymentsService: PaymentsService,
    private readonly stripeService: StripeService,
    private readonly orderPaymentService: OrderPaymentService,
    private readonly databaseService: DatabaseService,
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
    await this.cancelOverdueOrders()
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

  private async cancelOverdueOrders(): Promise<void> {
    const createdBefore = new Date(Date.now() - PAYMENT_WAIT_MS)

    const orderIds = await this.orderPaymentService.findUnpaidIds(
      createdBefore,
      CHECK_LIMIT,
    )

    for (const orderId of orderIds) {
      await this.cancelIfUnpaid(orderId).catch((error: unknown) => {
        this.logger.error(UNCANCELLED_ORDER_MESSAGE, { orderId }, error)
      })
    }
  }

  private cancelIfUnpaid(orderId: string): Promise<void> {
    return this.databaseService.db.transaction(async (transaction) => {
      const order = await this.orderPaymentService.lock(orderId, transaction)

      if (!order || !isPayable(order)) return

      const open = await this.paymentsRepository.findOpen(orderId, transaction)

      if (open) return

      await this.orderPaymentService.cancel(orderId, null, transaction)
    })
  }
}
