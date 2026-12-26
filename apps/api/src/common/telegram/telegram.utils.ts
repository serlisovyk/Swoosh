import { TelegramError } from 'telegraf'

export function toDeliveryError(error: unknown): Error {
  if (error instanceof TelegramError) {
    return new Error(`Telegram did not accept the message: ${error.message}`)
  }

  return new Error('Telegram did not answer')
}
