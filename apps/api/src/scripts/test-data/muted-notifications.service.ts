import { Injectable } from '@nestjs/common'

@Injectable()
export class MutedNotificationsService {
  add(): Promise<void> {
    return Promise.resolve()
  }
}
