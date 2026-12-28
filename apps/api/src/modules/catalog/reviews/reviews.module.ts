import { Module } from '@nestjs/common'
import { ProductsModule } from '@/modules/catalog/products'
import { UsersModule } from '@/modules/identity/users'
import { PhotosModule } from '@/modules/platform/photos'
import { UploadsModule } from '@/modules/platform/uploads'
import { OrdersModule } from '@/modules/sales/orders'
import { ReviewsResolver } from './reviews.resolver'
import { ReviewModerationService } from './review-moderation.service'
import { ReviewsService } from './reviews.service'
import { ReviewsRepository } from './reviews.repository'
import { ReviewPhotosService, ReviewPhotosRepository } from './photos'

@Module({
  imports: [
    OrdersModule,
    PhotosModule,
    ProductsModule,
    UploadsModule,
    UsersModule,
  ],
  providers: [
    ReviewsResolver,
    ReviewsService,
    ReviewModerationService,
    ReviewPhotosService,
    ReviewsRepository,
    ReviewPhotosRepository,
  ],
  exports: [ReviewsService, ReviewModerationService],
})
export class ReviewsModule {}
