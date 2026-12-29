import { Injectable } from '@nestjs/common'
import type { Transaction } from '@/common/database'
import { JobsService } from '@/common/jobs'
import { toPageWindow, type Page } from '@/common/pagination'
import { NotificationsRepository } from './notifications.repository'
import type { NotificationsInput } from './notifications.input'
import type { Notification } from './notifications.models'
import {
  NOTIFICATION_LIFETIME_MS,
  OLD_NOTIFICATIONS_CRON,
  OLD_NOTIFICATIONS_JOB,
  UNREAD_COUNT_LIMIT,
} from './notifications.constants'
import type { NewNotification } from './notifications.types'

@Injectable()
export class NotificationsService {
  constructor(
    private readonly notificationsRepository: NotificationsRepository,
    jobsService: JobsService,
  ) {
    jobsService.register({
      name: OLD_NOTIFICATIONS_JOB,
      cron: OLD_NOTIFICATIONS_CRON,
      handle: () => this.removeOld(),
    })
  }

  add(notification: NewNotification, transaction: Transaction): Promise<void> {
    return this.notificationsRepository.insert(notification, transaction)
  }

  removeBySubject(subjectId: string, transaction: Transaction): Promise<void> {
    return this.notificationsRepository.deleteBySubject(subjectId, transaction)
  }

  findPage(
    input: NotificationsInput,
    userId: string,
  ): Promise<Page<Notification>> {
    return this.notificationsRepository.findPage(userId, toPageWindow(input))
  }

  countUnread(userId: string): Promise<number> {
    return this.notificationsRepository.countUnread(userId, UNREAD_COUNT_LIMIT)
  }

  markRead(userId: string, id: number): Promise<void> {
    return this.notificationsRepository.markRead(userId, id)
  }

  markAllRead(userId: string, upTo: number): Promise<void> {
    return this.notificationsRepository.markReadUpTo(userId, upTo)
  }

  private removeOld(): Promise<void> {
    const oldestKept = new Date(Date.now() - NOTIFICATION_LIFETIME_MS)

    return this.notificationsRepository.deleteCreatedBefore(oldestKept)
  }
}
