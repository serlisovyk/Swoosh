import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { DatabaseService, type Transaction } from '@/common/database'
import { JobsService } from '@/common/jobs'
import { ValidationException } from '@/common/validation'
import type { User } from '@/modules/identity/users'
import {
  isCancellable,
  ORDER_NOT_FOUND_MESSAGE,
  OrderPaymentService,
  PAYMENT_STATUS,
  type OrderRow,
} from '@/modules/sales/orders'
import { PaymentsRepository } from './payments.repository'
import { RefundJobData } from './payments.input'
import { isRefundable, toPromisedSum, toRefundStatus } from './payments.utils'
import {
  PAYMENT_SESSION_STATUS,
  REFUND_JOB,
  STRIPE_REFUND_STATUS,
} from './payments.constants'
import type { PaymentRow, RefundAttempt } from './payments.types'
import { StripeService } from './stripe'

@Injectable()
export class RefundsService {
  private readonly logger = new Logger(RefundsService.name)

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

  async refundOrder(
    orderId: string,
    author: User,
    reason?: string | null,
  ): Promise<void> {
    await this.databaseService.db.transaction(async (transaction) => {
      const order = await this.orderPaymentService.lock(orderId, transaction)

      if (!order) throw new NotFoundException(ORDER_NOT_FOUND_MESSAGE)

      const payment = await this.paymentsRepository.findPaid(
        orderId,
        transaction,
      )

      if (!payment || !isRefundable(order)) {
        throw new ConflictException('The order has no payment to return')
      }

      if (reason && !isCancellable(order.status)) {
        throw new ValidationException({ reason: FIELD_ERROR_CODE.INVALID })
      }

      await this.startRefund(order, author, transaction, reason)

      await this.queue(payment.id, transaction)
    })
  }

  async sync(paymentIntentId: string): Promise<void> {
    const payment =
      await this.paymentsRepository.findByPaymentIntentId(paymentIntentId)

    if (!payment) return

    const made = await this.stripeService.listRefunds(paymentIntentId)

    await this.apply(payment, made)
  }

  private async startRefund(
    order: OrderRow,
    author: User,
    transaction: Transaction,
    reason?: string | null,
  ): Promise<void> {
    await this.orderPaymentService.changePaymentStatus(
      order,
      PAYMENT_STATUS.REFUNDING,
      transaction,
      author,
    )

    if (isCancellable(order.status)) {
      await this.orderPaymentService.cancel(
        order.id,
        author,
        transaction,
        reason,
      )
    }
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
    if (payment.status !== PAYMENT_SESSION_STATUS.PAID) {
      this.reportRejected(payment, refunds)

      return
    }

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
        order,
        status,
        transaction,
        null,
      )
    })
  }

  private reportRejected(
    { orderId }: PaymentRow,
    refunds: RefundAttempt[],
  ): void {
    if (refunds.some(({ status }) => status === STRIPE_REFUND_STATUS.FAILED)) {
      this.logger.error(
        'The return of rejected money failed: use the dashboard of Stripe',
        { orderId },
      )
    }
  }
}
