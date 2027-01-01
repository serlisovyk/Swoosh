import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Stripe } from 'stripe'
import { getEnv, type AppEnv } from '@/common/config'
import { toStripeAddress } from '../payments.utils'
import {
  INVALID_SIGNATURE_MESSAGE,
  NOT_SET_UP_MESSAGE,
  REFUND_LIST_LIMIT,
  STRIPE_OPERATIONS,
  STRIPE_OPTIONS,
} from '../payments.constants'
import type { CheckoutSession, RefundAttempt } from '../payments.types'
import { StripeRequestError } from './stripe.errors'

@Injectable()
export class StripeService {
  private readonly client: Stripe | undefined

  private readonly webhookSecret: string | undefined

  constructor(configService: ConfigService<AppEnv, true>) {
    const keys = getEnv(configService, 'payments')

    if (keys) {
      const address = toStripeAddress(keys.apiUrl)

      this.client = new Stripe(keys.secretKey, {
        ...STRIPE_OPTIONS,
        ...address,
      })
    }

    this.webhookSecret = keys?.webhookSecret
  }

  get isSetUp(): boolean {
    return Boolean(this.client)
  }

  createSession(
    request: Stripe.Checkout.SessionCreateParams,
    idempotencyKey: string,
  ): Promise<CheckoutSession> {
    return this.call(STRIPE_OPERATIONS.CREATE_SESSION, (client) =>
      client.checkout.sessions.create(request, { idempotencyKey }),
    )
  }

  retrieveSession(id: string): Promise<CheckoutSession> {
    return this.call(STRIPE_OPERATIONS.SHOW_SESSION, (client) =>
      client.checkout.sessions.retrieve(id),
    )
  }

  async expireSession(id: string): Promise<void> {
    await this.call(STRIPE_OPERATIONS.EXPIRE_SESSION, (client) =>
      client.checkout.sessions.expire(id),
    )
  }

  async listRefunds(paymentIntentId: string): Promise<RefundAttempt[]> {
    const { data } = await this.call(STRIPE_OPERATIONS.LIST_REFUNDS, (client) =>
      client.refunds.list({
        payment_intent: paymentIntentId,
        limit: REFUND_LIST_LIMIT,
      }),
    )

    return data
  }

  createRefund(paymentIntentId: string): Promise<RefundAttempt> {
    return this.call(STRIPE_OPERATIONS.CREATE_REFUND, (client) =>
      client.refunds.create({ payment_intent: paymentIntentId }),
    )
  }

  readEvent(
    payload: Buffer | undefined,
    signature: string | string[] | undefined,
  ): Stripe.Event {
    if (!this.webhookSecret) {
      throw new ServiceUnavailableException(NOT_SET_UP_MESSAGE)
    }

    if (!payload || typeof signature !== 'string') {
      throw new BadRequestException(INVALID_SIGNATURE_MESSAGE)
    }

    try {
      return Stripe.webhooks.constructEvent(
        payload,
        signature,
        this.webhookSecret,
      )
    } catch {
      throw new BadRequestException(INVALID_SIGNATURE_MESSAGE)
    }
  }

  private async call<T>(
    operation: string,
    request: (client: Stripe) => Promise<T>,
  ): Promise<T> {
    if (!this.client) {
      throw new ServiceUnavailableException(NOT_SET_UP_MESSAGE)
    }

    try {
      return await request(this.client)
    } catch (error) {
      if (!(error instanceof Stripe.errors.StripeError)) throw error

      const { type, code } = error

      throw new StripeRequestError(
        `Stripe refused ${operation}: ${type}, code ${code ?? 'none'}`,
        code,
      )
    }
  }
}
