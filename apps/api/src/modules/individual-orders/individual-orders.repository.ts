import { Injectable } from '@nestjs/common'
import type { Transaction } from '@/common/database'
import { individualOrders } from './individual-orders.tables'
import type { IndividualOrderInput } from './individual-orders.input'

@Injectable()
export class IndividualOrdersRepository {
  async insert(
    row: IndividualOrderInput,
    transaction: Transaction,
  ): Promise<void> {
    await transaction.insert(individualOrders).values(row)
  }
}
