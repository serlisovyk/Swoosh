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
import { ContactRequestsRepository } from './contact-requests.repository'
import type {
  ContactRequestInput,
  ContactRequestsInput,
} from './contact-requests.input'
import type {
  ContactRequest,
  ContactRequestsPage,
} from './contact-requests.models'
import { CONTACT_REQUEST_NOT_FOUND_MESSAGE } from './contact-requests.constants'

@Injectable()
export class ContactRequestsService {
  constructor(
    private readonly contactRequestsRepository: ContactRequestsRepository,
    private readonly databaseService: DatabaseService,
    private readonly emailService: EmailService,
    private readonly telegramService: TelegramService,
    private readonly journalService: JournalService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(input: ContactRequestInput): Promise<void> {
    await this.databaseService.db.transaction(async (transaction) => {
      const id = await this.contactRequestsRepository.insert(input, transaction)

      await this.emailService.sendContactRequest(input, transaction)

      await this.telegramService.sendContactRequest(transaction)

      const event = NOTIFICATION_EVENT.CONTACT_REQUEST_SENT

      await this.notificationsService.add({ event, subjectId: id }, transaction)
    })
  }

  async findPage(input: ContactRequestsInput): Promise<ContactRequestsPage> {
    const [{ items, total }, counts] = await Promise.all([
      this.contactRequestsRepository.findPage(input, toPageWindow(input)),
      this.contactRequestsRepository.countByStatus(input.search),
    ])

    return { items, total, statusCounts: toRequestStatusCounts(counts) }
  }

  async findPageForGuest(
    input: GuestRequestsInput,
  ): Promise<GuestRequestsPage> {
    const { items, total, statusCounts } = await this.findPage(input)

    return { items: items.map(toGuestRequest), total, statusCounts }
  }

  async findById(id: string): Promise<ContactRequest> {
    const request = await this.contactRequestsRepository.findById(id)

    if (!request) throw new NotFoundException(CONTACT_REQUEST_NOT_FOUND_MESSAGE)

    return request
  }

  countNew(): Promise<number> {
    return this.contactRequestsRepository.countNew()
  }

  countByDay(period: Period): Promise<DayCount[]> {
    return this.contactRequestsRepository.countByDay(period)
  }

  changeStatus(
    id: string,
    { status }: RequestStatusInput,
    author: User,
  ): Promise<ContactRequest> {
    return this.databaseService.db.transaction(async (transaction) => {
      const before = await this.contactRequestsRepository.lockById(
        id,
        transaction,
      )

      if (!before) {
        throw new NotFoundException(CONTACT_REQUEST_NOT_FOUND_MESSAGE)
      }

      if (before.status === status) return before

      await this.contactRequestsRepository.saveStatus(id, status, transaction)

      const action = JOURNAL_ACTION.CONTACT_REQUEST_STATUS_CHANGED
      const entry = toStatusEntry(action, before, status)

      await this.journalService.add(entry, author, transaction)

      return Object.assign(before, { status })
    })
  }

  async changeNote(
    id: string,
    { note, version }: RequestNoteInput,
    author: User,
  ): Promise<ContactRequest> {
    await this.databaseService.db.transaction(async (transaction) => {
      const request = await this.contactRequestsRepository.lockById(
        id,
        transaction,
      )

      if (!request) {
        throw new NotFoundException(CONTACT_REQUEST_NOT_FOUND_MESSAGE)
      }

      checkReadVersion(request.noteVersion, version)

      await this.contactRequestsRepository.saveNote(id, note, transaction)

      if (!isNoteChanged(request.note, note)) return

      const action = JOURNAL_ACTION.CONTACT_REQUEST_NOTE_CHANGED
      const entry = toNoteEntry(action, request)

      await this.journalService.add(entry, author, transaction)
    })

    return this.findById(id)
  }

  delete(id: string, author: User): Promise<void> {
    return this.databaseService.db.transaction(async (transaction) => {
      const request = await this.contactRequestsRepository.delete(
        id,
        transaction,
      )

      if (!request) {
        throw new NotFoundException(CONTACT_REQUEST_NOT_FOUND_MESSAGE)
      }

      const action = JOURNAL_ACTION.CONTACT_REQUEST_DELETED
      const entry = toRemovalEntry(action, request)

      await this.journalService.add(entry, author, transaction)

      await this.notificationsService.removeBySubject(id, transaction)
    })
  }
}
