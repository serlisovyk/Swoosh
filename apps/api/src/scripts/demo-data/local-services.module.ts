import { Global, Module } from '@nestjs/common'
import { EmailService } from '@/common/email'
import { JobsService } from '@/common/jobs'
import { LocalJobsService } from './local-jobs.service'
import { MutedEmailService } from './muted-email.service'

@Global()
@Module({
  providers: [
    LocalJobsService,
    { provide: JobsService, useExisting: LocalJobsService },
    { provide: EmailService, useClass: MutedEmailService },
  ],
  exports: [LocalJobsService, JobsService, EmailService],
})
export class LocalServicesModule {}
