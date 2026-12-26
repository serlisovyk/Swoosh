import { Module } from '@nestjs/common'
import { IndividualOrdersResolver } from './individual-orders.resolver'
import { IndividualOrdersService } from './individual-orders.service'
import { IndividualOrdersRepository } from './individual-orders.repository'

@Module({
  providers: [
    IndividualOrdersResolver,
    IndividualOrdersService,
    IndividualOrdersRepository,
  ],
  exports: [IndividualOrdersService],
})
export class IndividualOrdersModule {}
