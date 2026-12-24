import { Module } from '@nestjs/common'
import { ProductsModule } from '@/modules/catalog/products'
import { UsersModule } from '@/modules/identity/users'
import { PhotosModule } from '@/modules/platform/photos'
import { UploadsModule } from '@/modules/platform/uploads'
import { OrdersModule } from '@/modules/sales/orders'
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
