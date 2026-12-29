import { Global, Module } from '@nestjs/common'
import { NotificationsResolver } from './notifications.resolver'
import { NotificationsService } from './notifications.service'
import { NotificationsRepository } from './notifications.repository'

@Global()
@Module({
  providers: [
    NotificationsResolver,
    NotificationsService,
    NotificationsRepository,
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}
