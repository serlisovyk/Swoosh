import { Injectable } from '@nestjs/common'

@Injectable()
export class MutedTelegramService {
  sendOrder(): Promise<void> {
    return Promise.resolve()
  }

  sendReview(): Promise<void> {
    return Promise.resolve()
  }
}
