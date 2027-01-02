import { Global, Module } from '@nestjs/common'
import { EmailService } from '@/common/email'
import { JobsService } from '@/common/jobs'
import { TelegramService } from '@/common/telegram'
import { JournalService } from '@/modules/platform/journal'
import { NotificationsService } from '@/modules/platform/notifications'
import { LocalJobsService } from './local-jobs.service'
import { MutedEmailService } from './muted-email.service'
import { MutedJournalService } from './muted-journal.service'
import { MutedNotificationsService } from './muted-notifications.service'
import { MutedTelegramService } from './muted-telegram.service'

@Global()
@Module({
  providers: [
    LocalJobsService,
    { provide: JobsService, useExisting: LocalJobsService },
    { provide: EmailService, useClass: MutedEmailService },
    { provide: TelegramService, useClass: MutedTelegramService },
    { provide: JournalService, useClass: MutedJournalService },
    { provide: NotificationsService, useClass: MutedNotificationsService },
  ],
  exports: [
    LocalJobsService,
    JobsService,
    EmailService,
    TelegramService,
    JournalService,
    NotificationsService,
  ],
})
export class LocalServicesModule {}
