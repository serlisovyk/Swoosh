import { Injectable } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { EmailService } from '@/common/email'
import { ContactRequestsRepository } from './contact-requests.repository'
import type { ContactRequestInput } from './contact-requests.input'

@Injectable()
export class ContactRequestsService {
  constructor(
    private readonly contactRequestsRepository: ContactRequestsRepository,
    private readonly databaseService: DatabaseService,
    private readonly emailService: EmailService,
  ) {}

  async create(input: ContactRequestInput): Promise<void> {
    await this.databaseService.db.transaction(async (transaction) => {
      await this.contactRequestsRepository.insert(input, transaction)

      await this.emailService.sendContactRequest(input, transaction)
    })
  }
}
