import { Injectable } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { EmailService } from '@/common/email'
import { toPageWindow, type Page } from '@/common/pagination'
import { IndividualOrdersRepository } from './individual-orders.repository'
import type {
  IndividualOrderInput,
  IndividualOrdersInput,
} from './individual-orders.input'
import type { IndividualOrder } from './individual-orders.types'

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

  findPage({
    status,
    ...input
  }: IndividualOrdersInput): Promise<Page<IndividualOrder>> {
    return this.individualOrdersRepository.findPage(status, toPageWindow(input))
  }
}
