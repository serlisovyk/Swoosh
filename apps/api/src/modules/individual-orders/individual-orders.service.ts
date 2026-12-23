import { Injectable } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { EmailService } from '@/common/email'
import { IndividualOrdersRepository } from './individual-orders.repository'
import type { IndividualOrderInput } from './individual-orders.input'

@Injectable()
export class IndividualOrdersService {
  constructor(
    private readonly individualOrdersRepository: IndividualOrdersRepository,
    private readonly databaseService: DatabaseService,
    private readonly emailService: EmailService,
  ) {}

  async create(input: IndividualOrderInput): Promise<void> {
    await this.databaseService.db.transaction(async (transaction) => {
      await this.individualOrdersRepository.insert(input, transaction)

      await this.emailService.sendIndividualOrder(input, transaction)
    })
  }
}
