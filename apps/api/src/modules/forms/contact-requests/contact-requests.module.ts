import { Module } from '@nestjs/common'
import { ContactRequestsResolver } from './contact-requests.resolver'
import { ContactRequestsService } from './contact-requests.service'
import { ContactRequestsRepository } from './contact-requests.repository'

@Module({
  providers: [
    ContactRequestsResolver,
    ContactRequestsService,
    ContactRequestsRepository,
  ],
  exports: [ContactRequestsService],
})
export class ContactRequestsModule {}
