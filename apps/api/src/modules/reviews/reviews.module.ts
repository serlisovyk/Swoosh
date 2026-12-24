import { Module } from '@nestjs/common'
import { OrdersModule } from '@/modules/orders'
import { PhotosModule } from '@/modules/photos'
import { ProductsModule } from '@/modules/products'
import { UploadsModule } from '@/modules/uploads'
import { UsersModule } from '@/modules/users'
import { ReviewsResolver } from './reviews.resolver'
import { ReviewPhotosService } from './review-photos.service'
import { ReviewsService } from './reviews.service'
import { ReviewPhotosRepository } from './review-photos.repository'
import { ReviewsRepository } from './reviews.repository'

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
    ReviewPhotosService,
    ReviewsRepository,
    ReviewPhotosRepository,
  ],
  exports: [ReviewsService],
})
export class ReviewsModule {}
