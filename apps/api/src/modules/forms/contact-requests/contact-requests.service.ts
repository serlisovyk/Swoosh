import { Injectable, NotFoundException } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { EmailService } from '@/common/email'
import { toPageWindow } from '@/common/pagination'
import { TelegramService } from '@/common/telegram'
import {
  toRequestStatusCounts,
  type RequestStatusInput,
} from '@/modules/forms/requests'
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
  ) {}

  async create(input: ContactRequestInput): Promise<void> {
    await this.databaseService.db.transaction(async (transaction) => {
      await this.contactRequestsRepository.insert(input, transaction)

      await this.emailService.sendContactRequest(input, transaction)

      await this.telegramService.sendContactRequest(transaction)
    })
  }

  async findPage(input: ContactRequestsInput): Promise<ContactRequestsPage> {
    const [{ items, total }, counts] = await Promise.all([
      this.contactRequestsRepository.findPage(input, toPageWindow(input)),
      this.contactRequestsRepository.countByStatus(input.search),
    ])

    return { items, total, statusCounts: toRequestStatusCounts(counts) }
  }

  async findById(id: string): Promise<ContactRequest> {
    const request = await this.contactRequestsRepository.findById(id)

    if (!request) throw new NotFoundException(CONTACT_REQUEST_NOT_FOUND_MESSAGE)

    return request
  }

  async changeStatus(
    id: string,
    { status }: RequestStatusInput,
  ): Promise<ContactRequest> {
    const request = await this.contactRequestsRepository.updateStatus(
      id,
      status,
    )

    if (!request) {
      throw new NotFoundException(CONTACT_REQUEST_NOT_FOUND_MESSAGE)
    }

    return request
  }

  async delete(id: string): Promise<void> {
    const isDeleted = await this.contactRequestsRepository.delete(id)

    if (!isDeleted) {
      throw new NotFoundException(CONTACT_REQUEST_NOT_FOUND_MESSAGE)
    }
  }
}
