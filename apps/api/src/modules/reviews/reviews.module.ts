import { Module } from '@nestjs/common'
import { OrdersModule } from '@/modules/orders'
import { ProductsModule } from '@/modules/products'
import { ReviewsResolver } from './reviews.resolver'
import { ReviewsService } from './reviews.service'
import { ReviewsRepository } from './reviews.repository'

@Module({
  imports: [OrdersModule, ProductsModule],
  providers: [ReviewsResolver, ReviewsService, ReviewsRepository],
})
export class ReviewsModule {}
