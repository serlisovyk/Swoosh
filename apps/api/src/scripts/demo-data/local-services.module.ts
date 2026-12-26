import { Global, Module } from '@nestjs/common'
import { EmailService } from '@/common/email'
import { JobsService } from '@/common/jobs'
import { TelegramService } from '@/common/telegram'
import { LocalJobsService } from './local-jobs.service'
import { MutedEmailService } from './muted-email.service'
import { MutedTelegramService } from './muted-telegram.service'

@Global()
@Module({
  providers: [
    LocalJobsService,
    { provide: JobsService, useExisting: LocalJobsService },
    { provide: EmailService, useClass: MutedEmailService },
    { provide: TelegramService, useClass: MutedTelegramService },
  ],
  exports: [LocalJobsService, JobsService, EmailService, TelegramService],
})
export class LocalServicesModule {}
