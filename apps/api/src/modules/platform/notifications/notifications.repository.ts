import { Injectable } from '@nestjs/common'
import {
  and,
  desc,
  eq,
  getColumns,
  isNotNull,
  lt,
  lte,
  notExists,
  sql,
  type SQL,
} from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import { notificationReads, notifications } from './notifications.tables'
import type { Notification } from './notifications.models'
import type { NewNotification } from './notifications.types'

@Injectable()
export class NotificationsRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insert(row: NewNotification, transaction: Transaction): Promise<void> {
    await transaction.insert(notifications).values(row)
  }

  async deleteBySubject(
    subjectId: string,
    transaction: Transaction,
  ): Promise<void> {
    await transaction
      .delete(notifications)
      .where(eq(notifications.subjectId, subjectId))
  }

  async deleteCreatedBefore(date: Date): Promise<void> {
    await this.databaseService.db
      .delete(notifications)
      .where(lt(notifications.createdAt, date))
  }

  async findPage(
    userId: string,
    { limit, offset }: PageWindow,
  ): Promise<Page<Notification>> {
    const isRead = sql<boolean>`${isNotNull(notificationReads.userId)}`

    const [items, total] = await Promise.all([
      this.databaseService.db
        .select({ ...getColumns(notifications), isRead })
        .from(notifications)
        .leftJoin(notificationReads, this.toReadBy(userId))
        .orderBy(desc(notifications.id))
        .limit(limit)
        .offset(offset),
      this.databaseService.db.$count(notifications),
    ])

    return { items, total }
  }

  countUnread(userId: string, limit: number): Promise<number> {
    const read = this.databaseService.db
      .select()
      .from(notificationReads)
      .where(this.toReadBy(userId))

    const unread = this.databaseService.db
      .select({ id: notifications.id })
      .from(notifications)
      .where(notExists(read))
      .limit(limit)
      .as('unread')

    return this.databaseService.db.$count(unread)
  }

  markRead(userId: string, id: number): Promise<void> {
    return this.insertMarks(userId, eq(notifications.id, id))
  }

  markReadUpTo(userId: string, upTo: number): Promise<void> {
    return this.insertMarks(userId, lte(notifications.id, upTo))
  }

  private async insertMarks(userId: string, filter: SQL): Promise<void> {
    const marks = this.databaseService.db
      .select({
        userId: sql<string>`${userId}::uuid`.as('user_id'),
        notificationId: notifications.id,
      })
      .from(notifications)
      .where(filter)
      .for('key share')

    await this.databaseService.db
      .insert(notificationReads)
      .select(marks)
      .onConflictDoNothing()
  }

  private toReadBy(userId: string): SQL | undefined {
    return and(
      eq(notificationReads.notificationId, notifications.id),
      eq(notificationReads.userId, userId),
    )
  }
}
