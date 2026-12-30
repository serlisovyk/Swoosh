import { Injectable, Logger } from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import {
  DatabaseService,
  SNAPSHOT_READ,
  type Transaction,
} from '@/common/database'
import { ValidationException } from '@/common/validation'
import { CSV_ROWS_MAX } from '@/shared/constants'
import type { CsvSeparator } from '@/shared/types'
import { OrdersRepository } from '../orders.repository'
import type { AdminOrdersCsvInput } from '../orders.input'
import { toOrdersWithItems } from '../orders.utils'
import type { OrderWithItems } from '../orders.types'
import { toOrdersCsv } from './order-csv.utils'

@Injectable()
export class OrderCsvService {
  private readonly logger = new Logger(OrderCsvService.name)

  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly databaseService: DatabaseService,
  ) {}

  async toCsv(
    input: AdminOrdersCsvInput,
    separator: CsvSeparator,
    userId: string,
  ): Promise<string> {
    const orders = await this.databaseService.db.transaction(
      (transaction) => this.readAll(input, transaction),
      SNAPSHOT_READ,
    )

    this.logger.log('Orders were downloaded', { userId, count: orders.length })

    return toOrdersCsv(orders, separator)
  }

  private async readAll(
    input: AdminOrdersCsvInput,
    transaction: Transaction,
  ): Promise<OrderWithItems[]> {
    const total = await this.ordersRepository.count(input, transaction)

    if (total > CSV_ROWS_MAX) {
      throw new ValidationException({ input: FIELD_ERROR_CODE.TOO_LONG })
    }

    const rows = await this.ordersRepository.findAll(input, transaction)

    const orderIds = rows.map(({ id }) => id)

    const items = await this.ordersRepository.findItems(orderIds, transaction)

    return toOrdersWithItems(rows, items)
  }
}
