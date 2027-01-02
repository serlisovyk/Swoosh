import { Injectable } from '@nestjs/common'

@Injectable()
export class MutedJournalService {
  add(): Promise<void> {
    return Promise.resolve()
  }

  addMany(): Promise<void> {
    return Promise.resolve()
  }
}
