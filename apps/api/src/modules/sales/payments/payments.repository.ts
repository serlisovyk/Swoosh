import { Injectable } from '@nestjs/common'
import { and, asc, eq, isNull, lte, type SQL } from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import { payments } from './payments.tables'
import {
  PAYMENT_NOT_INSERTED_MESSAGE,
  PAYMENT_SESSION_STATUS,
} from './payments.constants'
import type {
  NewPaymentRow,
  PaymentOutcome,
  PaymentRow,
  SavedSession,
} from './payments.types'

@Injectable()
export class PaymentsRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  findOpen(
    orderId: string,
    transaction?: Transaction,
  ): Promise<PaymentRow | undefined> {
    const isOpenOfOrder = and(eq(payments.orderId, orderId), isOpen())

    return this.findFirst(isOpenOfOrder, transaction)
  }

  findOpenCreatedBefore(before: Date, limit: number): Promise<PaymentRow[]> {
    return this.databaseService.db
      .select()
      .from(payments)
      .where(and(isOpen(), lte(payments.createdAt, before)))
      .orderBy(asc(payments.createdAt), asc(payments.id))
      .limit(limit)
  }

  findPaid(
    orderId: string,
    transaction: Transaction,
  ): Promise<PaymentRow | undefined> {
    const isPaidOfOrder = and(
      eq(payments.orderId, orderId),
      eq(payments.status, PAYMENT_SESSION_STATUS.PAID),
    )

    return this.findFirst(isPaidOfOrder, transaction)
  }

  findById(
    id: string,
    transaction?: Transaction,
  ): Promise<PaymentRow | undefined> {
    return this.findFirst(eq(payments.id, id), transaction)
  }

  findBySessionId(sessionId: string): Promise<PaymentRow | undefined> {
    return this.findFirst(eq(payments.sessionId, sessionId))
  }

  findByPaymentIntentId(
    paymentIntentId: string,
  ): Promise<PaymentRow | undefined> {
    return this.findFirst(eq(payments.paymentIntentId, paymentIntentId))
  }

  async insert(
    row: NewPaymentRow,
    transaction: Transaction,
  ): Promise<PaymentRow> {
    const [payment] = await transaction.insert(payments).values(row).returning()

    if (!payment) throw new Error(PAYMENT_NOT_INSERTED_MESSAGE)

    return payment
  }

  async saveSession(id: string, session: SavedSession): Promise<boolean> {
    const saved = await this.databaseService.db
      .update(payments)
      .set(session)
      .where(and(eq(payments.id, id), isOpen()))
      .returning({ id: payments.id })

    return saved.length > 0
  }

  async saveOutcome(
    id: string,
    outcome: PaymentOutcome,
    transaction: Transaction,
  ): Promise<void> {
    await transaction.update(payments).set(outcome).where(eq(payments.id, id))
  }

  async close(id: string): Promise<void> {
    await this.expireWhere(eq(payments.id, id))
  }

  async closeUnused(id: string): Promise<void> {
    await this.expireWhere(and(eq(payments.id, id), isNull(payments.url)))
  }

  async closeBySessionId(sessionId: string): Promise<void> {
    await this.expireWhere(eq(payments.sessionId, sessionId))
  }

  private async findFirst(
    filter: SQL | undefined,
    transaction?: Transaction,
  ): Promise<PaymentRow | undefined> {
    const executor = transaction ?? this.databaseService.db

    const [payment] = await executor.select().from(payments).where(filter)

    return payment
  }

  private async expireWhere(filter: SQL | undefined): Promise<void> {
    await this.databaseService.db
      .update(payments)
      .set({ status: PAYMENT_SESSION_STATUS.EXPIRED })
      .where(and(filter, isOpen()))
  }
}

function isOpen(): SQL {
  return eq(payments.status, PAYMENT_SESSION_STATUS.OPEN)
}
