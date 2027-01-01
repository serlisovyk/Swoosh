import { Module } from '@nestjs/common'
import { ContactRequestsModule } from '@/modules/forms/contact-requests'
import { IndividualOrdersModule } from '@/modules/forms/individual-orders'
import { OrdersModule } from '@/modules/sales/orders'
import { StatisticsResolver } from './statistics.resolver'
import { StatisticsService } from './statistics.service'

@Module({
  imports: [ContactRequestsModule, IndividualOrdersModule, OrdersModule],
  providers: [StatisticsResolver, StatisticsService],
})
export class StatisticsModule {}
