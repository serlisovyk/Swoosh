import { Injectable, NotFoundException } from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { DatabaseService } from '@/common/database'
import { ValidationException } from '@/common/validation'
import type { User } from '@/modules/identity/users'
import { JournalService } from '@/modules/platform/journal'
import { OrdersRepository } from './orders.repository'
import type { OrderNoteInput } from './orders.input'
import { toNoteEntry } from './order-journal.utils'
import { ORDER_NOT_FOUND_MESSAGE } from './orders.constants'

@Injectable()
export class OrderNoteService {
  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly journalService: JournalService,
    private readonly databaseService: DatabaseService,
  ) {}

  change(
    id: string,
    { note, version }: OrderNoteInput,
    author: User,
  ): Promise<void> {
    return this.databaseService.db.transaction(async (transaction) => {
      const order = await this.ordersRepository.lockById(id, transaction)

      if (!order) throw new NotFoundException(ORDER_NOT_FOUND_MESSAGE)

      if (order.noteVersion !== version) {
        throw new ValidationException({ version: FIELD_ERROR_CODE.CHANGED })
      }

      await this.ordersRepository.saveNote(id, note, transaction)

      if (note === undefined || note === order.note) return

      await this.journalService.add(toNoteEntry(order), author, transaction)
    })
  }
}
