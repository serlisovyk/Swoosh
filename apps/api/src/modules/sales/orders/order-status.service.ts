import { Injectable, NotFoundException } from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { DatabaseService, type Transaction } from '@/common/database'
import { EmailService } from '@/common/email'
import { ValidationException } from '@/common/validation'
import { ProductsService } from '@/modules/catalog/products'
import type { User } from '@/modules/identity/users'
import { JournalService } from '@/modules/platform/journal'
import { ShopService } from '@/modules/platform/shop'
import { PromoCodesService } from '@/modules/sales/promo-codes'
import { OrdersRepository } from './orders.repository'
import type { OrderStatusInput } from './orders.input'
import { toStatusEntry } from './order-journal.utils'
import { toSentShop } from './order-letter.utils'
import { toStatusGuard } from './orders.utils'
import { ORDER_STATUS, PAYMENT_STATUS, type OrderStatus } from './orders.enums'
import {
  DELIVERY_STATUS_LABELS,
  ORDER_NOT_FOUND_MESSAGE,
} from './orders.constants'
import type { OrderRow } from './orders.types'

@Injectable()
export class OrderStatusService {
  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly productsService: ProductsService,
    private readonly promoCodesService: PromoCodesService,
    private readonly emailService: EmailService,
    private readonly journalService: JournalService,
    private readonly shopService: ShopService,
    private readonly databaseService: DatabaseService,
  ) {}

  async change(
    id: string,
    { status, reason }: OrderStatusInput,
    author: User,
  ): Promise<void> {
    const isCancellation = status === ORDER_STATUS.CANCELLED

    if (reason && !isCancellation) {
      throw new ValidationException({ reason: FIELD_ERROR_CODE.INVALID })
    }

    await this.databaseService.db.transaction(async (transaction) => {
      if (isCancellation) {
        const isCancelled = await this.cancel(id, author, transaction, reason)

        if (!isCancelled) await this.refuse(id, transaction)

        return
      }

      const order = await this.move(id, status, author, transaction)

      if (!order) await this.refuse(id, transaction)
    })
  }

  async cancel(
    id: string,
    author: User | null,
    transaction: Transaction,
    reason?: string | null,
  ): Promise<boolean> {
    const order = await this.move(
      id,
      ORDER_STATUS.CANCELLED,
      author,
      transaction,
      reason,
    )

    if (!order) return false

    const items = await this.ordersRepository.findItems([id], transaction)

    await this.productsService.returnStock(items, transaction)

    if (order.promoCodeId) {
      await this.promoCodesService.takeUseBack(order.promoCodeId, transaction)
    }

    return true
  }

  private async move(
    id: string,
    status: OrderStatus,
    author: User | null,
    transaction: Transaction,
    cancellationReason?: string | null,
  ): Promise<OrderRow | undefined> {
    const before = await this.ordersRepository.lockById(id, transaction)

    if (!before) return

    const change = {
      status,
      statusChangedAt: new Date(),
      statusChangedBy: author?.id ?? null,
      cancellationReason,
    }

    const order = await this.ordersRepository.changeStatus(
      id,
      toStatusGuard(status),
      change,
      transaction,
    )

    if (!order) return

    const entry = toStatusEntry(before, order)

    await this.journalService.add(entry, author, transaction)

    await this.sendLetter(order, transaction)

    return order
  }

  private async sendLetter(
    order: OrderRow,
    transaction: Transaction,
  ): Promise<void> {
    const { email, accessToken, number, status, deliveryMethod } = order
    const { paymentStatus, statusChangedBy, cancellationReason } = order

    const isPaymentOverdue =
      status === ORDER_STATUS.CANCELLED &&
      paymentStatus === PAYMENT_STATUS.UNPAID &&
      !statusChangedBy

    const hoursByShopId = await this.shopService.findOpeningHours(
      [order.shopId],
      transaction,
    )

    const letter = {
      to: email,
      token: accessToken,
      number,
      status: DELIVERY_STATUS_LABELS[deliveryMethod][status],
      shop: toSentShop(order, hoursByShopId),
      isPaymentOverdue,
      reason: cancellationReason,
    }

    await this.emailService.sendOrderStatus(letter, transaction)
  }

  private async refuse(id: string, transaction: Transaction): Promise<never> {
    const isFound = await this.ordersRepository.exists(id, transaction)

    if (!isFound) throw new NotFoundException(ORDER_NOT_FOUND_MESSAGE)

    throw new ValidationException({ status: FIELD_ERROR_CODE.INVALID })
  }
}
