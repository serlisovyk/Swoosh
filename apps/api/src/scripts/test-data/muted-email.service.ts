import { Injectable } from '@nestjs/common'

@Injectable()
export class MutedEmailService {
  sendOrder(): Promise<void> {
    return Promise.resolve()
  }

  sendOrderStatus(): Promise<void> {
    return Promise.resolve()
  }
}
