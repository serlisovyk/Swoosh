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
import { PaymentsRepository } from './payments.repository'
import { toPaymentIntentId } from './payments.utils'
import {
  PAYMENT_CURRENCY,
  PAYMENT_SESSION_STATUS,
  STRIPE_EVENT,
  STRIPE_PAYMENT_STATUS,
} from './payments.constants'
import type { CheckoutSession, PaymentRow } from './payments.types'
import { StripeService } from './stripe'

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

    const isRefundEvent =
      event.type === STRIPE_EVENT.REFUND_CREATED ||
      event.type === STRIPE_EVENT.REFUND_UPDATED ||
      event.type === STRIPE_EVENT.REFUND_FAILED

    if (isRefundEvent) {
      await this.syncRefunds(event.data.object.payment_intent)
    }
  }

  async complete(session: CheckoutSession): Promise<void> {
    if (session.payment_status !== STRIPE_PAYMENT_STATUS.PAID) return

    const knownPayment = await this.paymentsRepository.findBySessionId(
      session.id,
    )

    if (!knownPayment) {
      this.logger.warn('A payment came for an unknown session')

      return
    }

    await this.databaseService.db.transaction(async (transaction) => {
      const order = await this.orderPaymentService.lock(
        knownPayment.orderId,
        transaction,
      )

      const payment = await this.paymentsRepository.findById(
        knownPayment.id,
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
      this.logger.error('A payment that the order does not take is returned', {
        orderId: order.id,
      })

      return this.refundsService.queue(payment.id, transaction)
    }

    const isCancelled = order.status === ORDER_STATUS.CANCELLED

    const paymentStatus = isCancelled
      ? PAYMENT_STATUS.REFUNDING
      : PAYMENT_STATUS.PAID

    await this.orderPaymentService.changePaymentStatus(
      order,
      paymentStatus,
      transaction,
      null,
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
