import { ConflictException, Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { getEnv, type AppEnv } from '@/common/config'
import { DatabaseService } from '@/common/database'
import type { User } from '@/modules/identity/users'
import { OrderPaymentService } from '@/modules/sales/orders'
import { PaymentEventsService } from './payment-events.service'
import { StripeService } from './stripe.service'
import { PaymentsRepository } from './payments.repository'
import type { PayOrderInput } from './payments.input'
import {
  checkOrderProof,
  isOverdue,
  isPayable,
  toSessionRequest,
} from './payments.utils'
import {
  KEY_IN_USE_CODE,
  MIN_SESSION_LIFETIME_MS,
  MISSING_RESOURCE_CODE,
  MISSING_SESSION_MESSAGE,
  NO_SESSION_URL_MESSAGE,
  NOT_PAYABLE_MESSAGE,
  SESSION_LIFETIME_MS,
  STRIPE_PAYMENT_STATUS,
  STRIPE_SESSION_STATUS,
} from './payments.constants'
import type { PaymentLink, PaymentRow, ReservedPayment } from './payments.types'
import { StripeRequestError } from './stripe.errors'

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name)

  private readonly shopUrl: string

  constructor(
    private readonly paymentsRepository: PaymentsRepository,
    private readonly orderPaymentService: OrderPaymentService,
    private readonly paymentEventsService: PaymentEventsService,
    private readonly stripeService: StripeService,
    private readonly databaseService: DatabaseService,
    configService: ConfigService<AppEnv, true>,
  ) {
    this.shopUrl = getEnv(configService, 'app.webUrl')
  }

  async createLink(
    input: PayOrderInput,
    user: User | undefined,
  ): Promise<PaymentLink> {
    checkOrderProof(input)

    const orderId = await this.orderPaymentService.findId(input, user)

    return this.openLink(orderId)
  }

  async settleIfOver(payment: PaymentRow): Promise<void> {
    if (payment.expiresAt.getTime() <= Date.now()) return this.settle(payment)

    if (!payment.sessionId) return

    const session = await this.stripeService.retrieveSession(payment.sessionId)

    if (session.status === STRIPE_SESSION_STATUS.OPEN) return

    await this.settle(payment)
  }

  private async openLink(orderId: string): Promise<PaymentLink> {
    const reserved = await this.reserve(orderId)

    const { url, expiresAt } = reserved.payment
    const timeLeft = expiresAt.getTime() - Date.now()

    if (url && timeLeft > 0) return { url }

    if (!url && timeLeft > MIN_SESSION_LIFETIME_MS) {
      return this.createSession(reserved)
    }

    await this.settle(reserved.payment)

    return this.openLink(orderId)
  }

  private async settle({ id, orderId, sessionId }: PaymentRow): Promise<void> {
    if (sessionId) {
      const session = await this.stripeService
        .retrieveSession(sessionId)
        .catch((error: unknown) => this.skipMissing(orderId, error))

      if (session?.payment_status === STRIPE_PAYMENT_STATUS.PAID) {
        return this.paymentEventsService.complete(session)
      }

      if (session?.status === STRIPE_SESSION_STATUS.OPEN) {
        await this.stripeService.expireSession(session.id)
      }
    }

    await this.paymentsRepository.close(id)
  }

  private skipMissing(orderId: string, error: unknown): undefined {
    const isMissing =
      error instanceof StripeRequestError &&
      error.code === MISSING_RESOURCE_CODE

    if (!isMissing) throw error

    this.logger.warn(MISSING_SESSION_MESSAGE, { orderId })
  }

  private reserve(orderId: string): Promise<ReservedPayment> {
    return this.databaseService.db.transaction(async (transaction) => {
      const order = await this.orderPaymentService.lock(orderId, transaction)

      if (!order || !isPayable(order)) {
        throw new ConflictException(NOT_PAYABLE_MESSAGE)
      }

      const open = await this.paymentsRepository.findOpen(orderId, transaction)

      if (open) return { payment: open, order }

      if (isOverdue(order)) {
        throw new ConflictException(NOT_PAYABLE_MESSAGE)
      }

      const amount = await this.orderPaymentService.findTotal(
        order,
        transaction,
      )

      const expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS)

      const payment = await this.paymentsRepository.insert(
        { orderId, amount, expiresAt },
        transaction,
      )

      return { payment, order }
    })
  }

  private async createSession(reserved: ReservedPayment): Promise<PaymentLink> {
    const { id } = reserved.payment
    const request = toSessionRequest(reserved, this.shopUrl)

    const session = await this.stripeService
      .createSession(request, id)
      .catch((error: unknown) => this.giveUp(id, error))

    const { url } = session

    if (!url) throw new Error(NO_SESSION_URL_MESSAGE)

    const isSaved = await this.paymentsRepository.saveSession(id, {
      sessionId: session.id,
      url,
    })

    if (!isSaved) throw new ConflictException(NOT_PAYABLE_MESSAGE)

    return { url }
  }

  private async giveUp(paymentId: string, error: unknown): Promise<never> {
    const isKeyInUse =
      error instanceof StripeRequestError && error.code === KEY_IN_USE_CODE

    if (!isKeyInUse) await this.paymentsRepository.closeUnused(paymentId)

    throw error
  }
}
