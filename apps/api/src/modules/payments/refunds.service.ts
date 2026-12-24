import { Injectable } from '@nestjs/common'
import { DatabaseService, type Transaction } from '@/common/database'
import { JobsService } from '@/common/jobs'
import { OrderPaymentService } from '@/modules/orders'
import { StripeService } from './stripe.service'
import { PaymentsRepository } from './payments.repository'
import { RefundJobData } from './payments.input'
import { toPromisedSum, toRefundStatus } from './payments.utils'
import { PAYMENT_SESSION_STATUS, REFUND_JOB } from './payments.constants'
import type { PaymentRow, RefundAttempt } from './payments.types'

@Injectable()
export class RefundsService {
  constructor(
    private readonly paymentsRepository: PaymentsRepository,
    private readonly orderPaymentService: OrderPaymentService,
    private readonly stripeService: StripeService,
    private readonly databaseService: DatabaseService,
    private readonly jobsService: JobsService,
  ) {
    jobsService.register({
      name: REFUND_JOB,
      data: RefundJobData,
      handle: ({ paymentId }) => this.refund(paymentId),
    })
  }

  async queue(paymentId: string, transaction: Transaction): Promise<void> {
    await this.jobsService.add(REFUND_JOB, { paymentId }, transaction)
  }

  private async refund(paymentId: string): Promise<void> {
    const payment = await this.paymentsRepository.findById(paymentId)

    if (!payment?.paymentIntentId) return

    const { paymentIntentId, amount } = payment

    const made = await this.stripeService.listRefunds(paymentIntentId)

    if (toPromisedSum(made) >= amount) return this.apply(payment, made)

    const refund = await this.stripeService.createRefund(paymentIntentId)

    await this.apply(payment, [...made, refund])
  }

  private async apply(
    payment: PaymentRow,
    refunds: RefundAttempt[],
  ): Promise<void> {
    if (payment.status !== PAYMENT_SESSION_STATUS.PAID) return

    await this.databaseService.db.transaction(async (transaction) => {
      const order = await this.orderPaymentService.lock(
        payment.orderId,
        transaction,
      )

      if (!order) return

      const status = toRefundStatus(
        refunds,
        payment.amount,
        order.paymentStatus,
      )

      if (!status || status === order.paymentStatus) return

      await this.orderPaymentService.changePaymentStatus(
        order.id,
        status,
        transaction,
      )
    })
  }
}
