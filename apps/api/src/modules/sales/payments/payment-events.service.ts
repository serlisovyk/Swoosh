import { Injectable, Logger } from '@nestjs/common'
import type { Stripe } from 'stripe'
import { DatabaseService, type Transaction } from '@/common/database'
import {
  OrderPaymentService,
  ORDER_STATUS,
  PAYMENT_STATUS,
  type OrderRow,
} from '@/modules/sales/orders'
import { RefundsService } from './refunds.service'
import { StripeService } from './stripe.service'
import { PaymentsRepository } from './payments.repository'
import { toPaymentIntentId } from './payments.utils'
import {
  PAYMENT_CURRENCY,
  PAYMENT_SESSION_STATUS,
  REJECTED_PAYMENT_MESSAGE,
  UNKNOWN_SESSION_MESSAGE,
  STRIPE_EVENT,
  STRIPE_PAYMENT_STATUS,
} from './payments.constants'
import type { CheckoutSession, PaymentRow } from './payments.types'

@Injectable()
export class PaymentEventsService {
  private readonly logger = new Logger(PaymentEventsService.name)

  constructor(
    private readonly paymentsRepository: PaymentsRepository,
    private readonly orderPaymentService: OrderPaymentService,
    private readonly refundsService: RefundsService,
    private readonly stripeService: StripeService,
    private readonly databaseService: DatabaseService,
  ) {}

  async receive(
    payload: Buffer | undefined,
    signature: string | string[] | undefined,
  ): Promise<void> {
    const event = this.stripeService.readEvent(payload, signature)

    if (event.type === STRIPE_EVENT.SESSION_COMPLETED) {
      await this.complete(event.data.object)
    }

    if (event.type === STRIPE_EVENT.SESSION_EXPIRED) {
      await this.paymentsRepository.closeBySessionId(event.data.object.id)
    }

    if (
      event.type === STRIPE_EVENT.REFUND_CREATED ||
      event.type === STRIPE_EVENT.REFUND_UPDATED ||
      event.type === STRIPE_EVENT.REFUND_FAILED
    ) {
      await this.syncRefunds(event.data.object.payment_intent)
    }
  }

  async complete(session: CheckoutSession): Promise<void> {
    if (session.payment_status !== STRIPE_PAYMENT_STATUS.PAID) return

    const found = await this.paymentsRepository.findBySessionId(session.id)

    if (!found) {
      this.logger.warn(UNKNOWN_SESSION_MESSAGE)

      return
    }

    await this.databaseService.db.transaction(async (transaction) => {
      const order = await this.orderPaymentService.lock(
        found.orderId,
        transaction,
      )

      const payment = await this.paymentsRepository.findById(
        found.id,
        transaction,
      )

      if (!order || !payment || isTaken(payment)) return

      await this.accept(session, payment, order, transaction)
    })

    await this.syncRefunds(session.payment_intent)
  }

  private async syncRefunds(
    intent: Stripe.Refund['payment_intent'],
  ): Promise<void> {
    const paymentIntentId = toPaymentIntentId(intent)

    if (paymentIntentId) await this.refundsService.sync(paymentIntentId)
  }

  private async accept(
    session: CheckoutSession,
    payment: PaymentRow,
    order: OrderRow,
    transaction: Transaction,
  ): Promise<void> {
    const paymentIntentId = toPaymentIntentId(session.payment_intent)

    const isAsAsked =
      session.amount_total === payment.amount &&
      session.currency === PAYMENT_CURRENCY

    const isAwaited = isAsAsked && order.paymentStatus === PAYMENT_STATUS.UNPAID

    const status = isAwaited
      ? PAYMENT_SESSION_STATUS.PAID
      : PAYMENT_SESSION_STATUS.REJECTED

    await this.paymentsRepository.saveOutcome(
      payment.id,
      { status, paymentIntentId },
      transaction,
    )

    if (!isAwaited) {
      this.logger.error(REJECTED_PAYMENT_MESSAGE, { orderId: order.id })

      return this.refundsService.queue(payment.id, transaction)
    }

    const isCancelled = order.status === ORDER_STATUS.CANCELLED

    await this.orderPaymentService.changePaymentStatus(
      order.id,
      isCancelled ? PAYMENT_STATUS.REFUNDING : PAYMENT_STATUS.PAID,
      transaction,
    )

    if (isCancelled) {
      await this.refundsService.queue(payment.id, transaction)
    }
  }
}

function isTaken({ status }: PaymentRow): boolean {
  return (
    status === PAYMENT_SESSION_STATUS.PAID ||
    status === PAYMENT_SESSION_STATUS.REJECTED
  )
}
