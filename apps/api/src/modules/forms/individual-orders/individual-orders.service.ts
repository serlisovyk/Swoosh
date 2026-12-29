import { Injectable, NotFoundException } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { EmailService } from '@/common/email'
import { toPageWindow } from '@/common/pagination'
import { TelegramService } from '@/common/telegram'
import {
  toRequestStatusCounts,
  type RequestStatusInput,
} from '@/modules/forms/requests'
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
  ) {}

  async create(input: IndividualOrderInput): Promise<void> {
    await this.databaseService.db.transaction(async (transaction) => {
      await this.individualOrdersRepository.insert(input, transaction)

      await this.emailService.sendIndividualOrder(input, transaction)

      await this.telegramService.sendIndividualOrder(transaction)
    })
  }

  async findPage(input: IndividualOrdersInput): Promise<IndividualOrdersPage> {
    const [{ items, total }, counts] = await Promise.all([
      this.individualOrdersRepository.findPage(input, toPageWindow(input)),
      this.individualOrdersRepository.countByStatus(input.search),
    ])

    return { items, total, statusCounts: toRequestStatusCounts(counts) }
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

  async changeStatus(
    id: string,
    { status }: RequestStatusInput,
  ): Promise<IndividualOrder> {
    const order = await this.individualOrdersRepository.updateStatus(id, status)

    if (!order) {
      throw new NotFoundException(INDIVIDUAL_ORDER_NOT_FOUND_MESSAGE)
    }

    return order
  }

  async delete(id: string): Promise<void> {
    const isDeleted = await this.individualOrdersRepository.delete(id)

    if (!isDeleted) {
      throw new NotFoundException(INDIVIDUAL_ORDER_NOT_FOUND_MESSAGE)
    }
  }
}
