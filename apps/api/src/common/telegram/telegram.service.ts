import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { InjectBot } from 'nestjs-telegraf'
import { Telegraf } from 'telegraf'
import { getEnv, type AppEnv } from '@/common/config'
import type { Transaction } from '@/common/database'
import { EMAIL_RETRY } from '@/common/email'
import { JobsService } from '@/common/jobs'
import { TelegramJobData } from './telegram.input'
import {
  toDeliveryError,
  toOrderPaymentText,
  toOrderText,
  toReviewText,
} from './telegram.utils'
import {
  CONTACT_REQUEST_MESSAGE,
  INDIVIDUAL_ORDER_MESSAGE,
  REGISTRATION_MESSAGE,
  TELEGRAM_JOB,
} from './telegram.constants'
import type {
  OrderMessage,
  OrderPaymentMessage,
  ReviewMessage,
} from './telegram.types'

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name)

  private readonly chatId: string | undefined

  constructor(
    configService: ConfigService<AppEnv, true>,
    private readonly jobsService: JobsService,
    @InjectBot() private readonly bot: Telegraf,
  ) {
    this.chatId = getEnv(configService, 'telegram')?.chatId

    jobsService.register({
      name: TELEGRAM_JOB,
      data: TelegramJobData,
      handle: (data) => this.deliver(data),
      retry: EMAIL_RETRY,
    })
  }

  async sendRegistration(transaction?: Transaction): Promise<void> {
    await this.send(REGISTRATION_MESSAGE, transaction)
  }

  async sendOrder(
    order: OrderMessage,
    transaction?: Transaction,
  ): Promise<void> {
    await this.send(toOrderText(order), transaction)
  }

  async sendOrderPayment(
    payment: OrderPaymentMessage,
    transaction?: Transaction,
  ): Promise<void> {
    await this.send(toOrderPaymentText(payment), transaction)
  }

  async sendContactRequest(transaction?: Transaction): Promise<void> {
    await this.send(CONTACT_REQUEST_MESSAGE, transaction)
  }

  async sendIndividualOrder(transaction?: Transaction): Promise<void> {
    await this.send(INDIVIDUAL_ORDER_MESSAGE, transaction)
  }

  async sendReview(
    review: ReviewMessage,
    transaction?: Transaction,
  ): Promise<void> {
    await this.send(toReviewText(review), transaction)
  }

  private async send(text: string, transaction?: Transaction): Promise<void> {
    const data: TelegramJobData = { text }

    await this.jobsService.add(TELEGRAM_JOB, data, transaction)
  }

  private async deliver({ text }: TelegramJobData): Promise<void> {
    if (!this.chatId) {
      this.logger.log(`Telegram message: ${text}`)

      return
    }

    try {
      await this.bot.telegram.sendMessage(this.chatId, text)
    } catch (error) {
      throw toDeliveryError(error)
    }
  }
}
