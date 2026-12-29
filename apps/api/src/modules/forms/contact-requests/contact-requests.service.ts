import { Injectable, NotFoundException } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { EmailService } from '@/common/email'
import { toPageWindow, type Page } from '@/common/pagination'
import { TelegramService } from '@/common/telegram'
import type { RequestStatusInput } from '@/modules/forms/requests'
import { ContactRequestsRepository } from './contact-requests.repository'
import type {
  ContactRequestInput,
  ContactRequestsInput,
} from './contact-requests.input'
import type { ContactRequest } from './contact-requests.models'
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

  findPage({
    status,
    ...input
  }: ContactRequestsInput): Promise<Page<ContactRequest>> {
    return this.contactRequestsRepository.findPage(status, toPageWindow(input))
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
