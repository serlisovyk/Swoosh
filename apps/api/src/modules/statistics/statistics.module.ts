import { Module } from '@nestjs/common'
import { ProductsModule } from '@/modules/catalog/products'
import { ReviewsModule } from '@/modules/catalog/reviews'
import { ContactRequestsModule } from '@/modules/forms/contact-requests'
import { IndividualOrdersModule } from '@/modules/forms/individual-orders'
import { OrdersModule } from '@/modules/sales/orders'
import { StatisticsResolver } from './statistics.resolver'
import { StatisticsService } from './statistics.service'

@Module({
  imports: [
    ContactRequestsModule,
    IndividualOrdersModule,
    OrdersModule,
    ProductsModule,
    ReviewsModule,
  ],
  providers: [StatisticsResolver, StatisticsService],
})
export class StatisticsModule {}
