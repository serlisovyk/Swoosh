import { Global, Module } from '@nestjs/common'
import { JournalResolver } from './journal.resolver'
import { JournalService } from './journal.service'
import { JournalRepository } from './journal.repository'

@Global()
@Module({
  providers: [JournalResolver, JournalService, JournalRepository],
  exports: [JournalService],
})
export class JournalModule {}
