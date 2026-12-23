import { Injectable } from '@nestjs/common'
import type { Transaction } from '@/common/database'
import { contactRequests } from './contact-requests.tables'
import type { ContactRequestInput } from './contact-requests.input'

@Injectable()
export class ContactRequestsRepository {
  async insert(
    row: ContactRequestInput,
    transaction: Transaction,
  ): Promise<void> {
    await transaction.insert(contactRequests).values(row)
  }
}
