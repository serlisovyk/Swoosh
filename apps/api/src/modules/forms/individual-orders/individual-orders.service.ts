import { Injectable, NotFoundException } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { EmailService } from '@/common/email'
import { toPageWindow } from '@/common/pagination'
import { isNoteChanged } from '@/common/staff-note'
import { TelegramService } from '@/common/telegram'
import { checkReadVersion } from '@/common/validation'
import {
  toNoteEntry,
  toGuestRequest,
  toRemovalEntry,
  toRequestStatusCounts,
  toStatusEntry,
  type GuestRequestsInput,
  type GuestRequestsPage,
  type RequestNoteInput,
  type RequestStatusInput,
} from '@/modules/forms/requests'
import type { User } from '@/modules/identity/users'
import { JOURNAL_ACTION, JournalService } from '@/modules/platform/journal'
import {
  NOTIFICATION_EVENT,
  NotificationsService,
} from '@/modules/platform/notifications'
import type { DayCount, Period } from '@/shared/types'
import { IndividualOrdersRepository } from './individual-orders.repository'
import type {
  IndividualOrderInput,
  IndividualOrdersInput,
} from './individual-orders.input'
import type {
  IndividualOrder,
  IndividualOrdersPage,
} from './individual-orders.models'
import { INDIVIDUAL_ORDER_NOT_FOUND_MESSAGE } from './individual-orders.constants'

@Injectable()
export class IndividualOrdersService {
  constructor(
    private readonly individualOrdersRepository: IndividualOrdersRepository,
    private readonly databaseService: DatabaseService,
    private readonly emailService: EmailService,
    private readonly telegramService: TelegramService,
    private readonly journalService: JournalService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(input: IndividualOrderInput): Promise<void> {
    await this.databaseService.db.transaction(async (transaction) => {
      const id = await this.individualOrdersRepository.insert(
        input,
        transaction,
      )

      await this.emailService.sendIndividualOrder(input, transaction)

      await this.telegramService.sendIndividualOrder(transaction)

      const event = NOTIFICATION_EVENT.INDIVIDUAL_ORDER_SENT

      await this.notificationsService.add({ event, subjectId: id }, transaction)
    })
  }

  async findPage(input: IndividualOrdersInput): Promise<IndividualOrdersPage> {
    const [{ items, total }, counts] = await Promise.all([
      this.individualOrdersRepository.findPage(input, toPageWindow(input)),
      this.individualOrdersRepository.countByStatus(input.search),
    ])

    return { items, total, statusCounts: toRequestStatusCounts(counts) }
  }

  async findPageForGuest(
    input: GuestRequestsInput,
  ): Promise<GuestRequestsPage> {
    const { items, total, statusCounts } = await this.findPage(input)

    return { items: items.map(toGuestRequest), total, statusCounts }
  }

  async findById(id: string): Promise<IndividualOrder> {
    const request = await this.individualOrdersRepository.findById(id)

    if (!request) {
      throw new NotFoundException(INDIVIDUAL_ORDER_NOT_FOUND_MESSAGE)
    }

    return request
  }

  countNew(): Promise<number> {
    return this.individualOrdersRepository.countNew()
  }

  countByDay(period: Period): Promise<DayCount[]> {
    return this.individualOrdersRepository.countByDay(period)
  }

  changeStatus(
    id: string,
    { status }: RequestStatusInput,
    author: User,
  ): Promise<IndividualOrder> {
    return this.databaseService.db.transaction(async (transaction) => {
      const before = await this.individualOrdersRepository.lockById(
        id,
        transaction,
      )

      if (!before) {
        throw new NotFoundException(INDIVIDUAL_ORDER_NOT_FOUND_MESSAGE)
      }

      if (before.status === status) return before

      await this.individualOrdersRepository.saveStatus(id, status, transaction)

      const action = JOURNAL_ACTION.INDIVIDUAL_ORDER_STATUS_CHANGED
      const entry = toStatusEntry(action, before, status)

      await this.journalService.add(entry, author, transaction)

      return Object.assign(before, { status })
    })
  }

  async changeNote(
    id: string,
    { note, version }: RequestNoteInput,
    author: User,
  ): Promise<IndividualOrder> {
    await this.databaseService.db.transaction(async (transaction) => {
      const request = await this.individualOrdersRepository.lockById(
        id,
        transaction,
      )

      if (!request) {
        throw new NotFoundException(INDIVIDUAL_ORDER_NOT_FOUND_MESSAGE)
      }

      checkReadVersion(request.noteVersion, version)

      await this.individualOrdersRepository.saveNote(id, note, transaction)

      if (!isNoteChanged(request.note, note)) return

      const action = JOURNAL_ACTION.INDIVIDUAL_ORDER_NOTE_CHANGED
      const entry = toNoteEntry(action, request)

      await this.journalService.add(entry, author, transaction)
    })

    return this.findById(id)
  }

  delete(id: string, author: User): Promise<void> {
    return this.databaseService.db.transaction(async (transaction) => {
      const request = await this.individualOrdersRepository.delete(
        id,
        transaction,
      )

      if (!request) {
        throw new NotFoundException(INDIVIDUAL_ORDER_NOT_FOUND_MESSAGE)
      }

      const action = JOURNAL_ACTION.INDIVIDUAL_ORDER_DELETED
      const entry = toRemovalEntry(action, request)

      await this.journalService.add(entry, author, transaction)

      await this.notificationsService.removeBySubject(id, transaction)
    })
  }
}
