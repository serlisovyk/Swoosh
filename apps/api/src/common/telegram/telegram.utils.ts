import { TelegramError, type Context, type MiddlewareFn } from 'telegraf'
import { formatPrice } from '@swoosh/shared'
import { PAYMENT_LETTER } from '@/common/email'
import { ACCOUNT_CREATED_LINE, NO_ANSWER_MESSAGE } from './telegram.constants'
import type {
  OrderMessage,
  OrderPaymentMessage,
  ReviewMessage,
} from './telegram.types'

export function toOrderText({
  number,
  total,
  delivery,
  hasNewAccount,
}: OrderMessage): string {
  const lines = [
    `🛒 New order #${number}`,
    `Total: ${formatPrice(total)}`,
    `Delivery: ${delivery}`,
  ]

  if (hasNewAccount) lines.push(ACCOUNT_CREATED_LINE)

  return lines.join('\n')
}

export function toOrderPaymentText({
  number,
  total,
  event,
}: OrderPaymentMessage): string {
  const isPaid = event === PAYMENT_LETTER.PAID

  const title = isPaid
    ? `💰 Order #${number} paid`
    : `↩️ Order #${number} refunded`

  return [title, `Amount: ${formatPrice(total)}`].join('\n')
}

export function toReviewText({ productName, rating }: ReviewMessage): string {
  return [
    '⭐ Review waiting for approval',
    `Product: ${productName}`,
    `Rating: ${rating} of 5`,
  ].join('\n')
}

export function allowOnlyChat(
  chatId: string | undefined,
): MiddlewareFn<Context> {
  return async (context, next) => {
    if (String(context.chat?.id) === chatId) await next()
  }
}

export function toDeliveryError(error: unknown): Error {
  if (error instanceof TelegramError) {
    return new Error(`Telegram did not accept the message: ${error.message}`)
  }

  return new Error(NO_ANSWER_MESSAGE)
}

export function toFailureReason(error: unknown): unknown {
  if (error instanceof TelegramError) return error.message

  const isNetworkError = error instanceof Error && error.name === 'FetchError'

  if (isNetworkError) return NO_ANSWER_MESSAGE

  return error
}
