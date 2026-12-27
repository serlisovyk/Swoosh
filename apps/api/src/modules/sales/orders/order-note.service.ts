import { Injectable, NotFoundException } from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { ValidationException } from '@/common/validation'
import { OrdersRepository } from './orders.repository'
import type { OrderNoteInput } from './orders.input'
import { ORDER_NOT_FOUND_MESSAGE } from './orders.constants'

@Injectable()
export class OrderNoteService {
  constructor(private readonly ordersRepository: OrdersRepository) {}

  async change(id: string, input: OrderNoteInput): Promise<void> {
    const isSaved = await this.ordersRepository.saveNote(id, input)

    if (isSaved) return

    const [order] = await this.ordersRepository.findById(id)

    if (!order) throw new NotFoundException(ORDER_NOT_FOUND_MESSAGE)

    throw new ValidationException({ version: FIELD_ERROR_CODE.CHANGED })
  }
}
