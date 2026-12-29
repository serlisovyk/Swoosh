import { Injectable, NotFoundException } from '@nestjs/common'
import type { Transaction } from '@/common/database'
import {
  EmailService,
  PAYMENT_LETTER,
  type PaymentLetter,
} from '@/common/email'
import { TelegramService } from '@/common/telegram'
import type { User } from '@/modules/identity/users'
import { JournalService } from '@/modules/platform/journal'
import {
  NOTIFICATION_EVENT,
  NotificationsService,
} from '@/modules/platform/notifications'
import { OrderStatusService } from './order-status.service'
import { OrderPaymentRepository } from './order-payment.repository'
import { OrdersRepository } from './orders.repository'
import { toPaymentEntry } from './order-journal.utils'
import { toOrderSums } from './orders.utils'
import { PAYMENT_STATUS, type PaymentStatus } from './orders.enums'
import { ORDER_NOT_FOUND_MESSAGE } from './orders.constants'
import type { OrderProof, OrderRow } from './orders.types'

@Injectable()
export class OrderPaymentService {
  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly orderPaymentRepository: OrderPaymentRepository,
    private readonly orderStatusService: OrderStatusService,
    private readonly emailService: EmailService,
    private readonly telegramService: TelegramService,
    private readonly journalService: JournalService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async findId(proof: OrderProof, user: User | undefined): Promise<string> {
    const [order] = await this.findByProof(proof, user)

    if (!order) throw new NotFoundException(ORDER_NOT_FOUND_MESSAGE)

    return order.id
  }

  findUnpaidIds(createdBefore: Date, limit: number): Promise<string[]> {
    return this.orderPaymentRepository.findUnpaidIds(createdBefore, limit)
  }

  findRefundingIds(before: Date, limit: number): Promise<string[]> {
    return this.orderPaymentRepository.findRefundingIds(before, limit)
  }

  savePaymentStatusCheck(id: string): Promise<void> {
    return this.orderPaymentRepository.savePaymentStatusCheck(id)
  }

  lock(id: string, transaction: Transaction): Promise<OrderRow | undefined> {
    return this.ordersRepository.lockById(id, transaction)
  }

  async findTotal(order: OrderRow, transaction: Transaction): Promise<number> {
    const items = await this.ordersRepository.findItems([order.id], transaction)

    const { promoDiscount, deliveryPrice } = order

    return toOrderSums(items, promoDiscount, deliveryPrice).total
  }

  async changePaymentStatus(
    before: OrderRow,
    status: PaymentStatus,
    transaction: Transaction,
    author: User | null,
  ): Promise<void> {
    const order = await this.orderPaymentRepository.savePaymentStatus(
      before.id,
      status,
      transaction,
    )

    if (!order) return

    const isJournaled =
      status !== before.paymentStatus && status !== PAYMENT_STATUS.PAID

    if (isJournaled) {
      const entry = toPaymentEntry(before, order)

      await this.journalService.add(entry, author, transaction)
    }

    if (status === PAYMENT_STATUS.PAID) {
      await this.tellOfPayment(order, PAYMENT_LETTER.PAID, transaction)
    }

    if (status === PAYMENT_STATUS.REFUNDED) {
      await this.tellOfPayment(order, PAYMENT_LETTER.REFUNDED, transaction)
    }

    const isRefundNewlyFailed =
      status === PAYMENT_STATUS.REFUND_FAILED && status !== before.paymentStatus

    if (isRefundNewlyFailed) {
      await this.tellOfFailedRefund(order, transaction)
    }
  }

  async cancel(
    id: string,
    author: User | null,
    transaction: Transaction,
    reason?: string | null,
  ): Promise<void> {
    await this.orderStatusService.cancel(id, author, transaction, reason)
  }

  private async findByProof(
    { orderId, token, requestId }: OrderProof,
    user: User | undefined,
  ): Promise<OrderRow[]> {
    if (token) return this.ordersRepository.findByToken(token)

    if (requestId) return this.ordersRepository.findByRequest(requestId)

    if (orderId && user) return this.ordersRepository.findOwned(orderId, user)

    return []
  }

  private tellOfFailedRefund(
    { id, number }: OrderRow,
    transaction: Transaction,
  ): Promise<void> {
    const notification = {
      event: NOTIFICATION_EVENT.REFUND_FAILED,
      subjectId: id,
      subjectName: String(number),
    }

    return this.notificationsService.add(notification, transaction)
  }

  private async tellOfPayment(
    order: OrderRow,
    event: PaymentLetter,
    transaction: Transaction,
  ): Promise<void> {
    const total = await this.findTotal(order, transaction)

    const payment = { number: order.number, total, event }
    const letter = { ...payment, to: order.email, token: order.accessToken }

    await this.emailService.sendOrderPayment(letter, transaction)

    await this.telegramService.sendOrderPayment(payment, transaction)
  }
}
