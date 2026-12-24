import { Module } from '@nestjs/common'
import { CategoriesModule } from '@/modules/catalog/categories'
import { PhotosModule } from '@/modules/platform/photos'
import { CatalogResolver } from './catalog.resolver'
import { ProductsResolver } from './products.resolver'
import { CatalogService } from './catalog.service'
import { ProductPhotosService } from './product-photos.service'
import { ProductsService } from './products.service'
import { CatalogRepository } from './catalog.repository'
import { ProductPhotosRepository } from './product-photos.repository'
import { ProductRatingsRepository } from './product-ratings.repository'
import { ProductsRepository } from './products.repository'

@Module({
  imports: [CategoriesModule, PhotosModule],
  providers: [
    ProductsResolver,
    ProductsService,
    ProductPhotosService,
    ProductsRepository,
    ProductPhotosRepository,
    ProductRatingsRepository,
    CatalogResolver,
    CatalogService,
    CatalogRepository,
  ],
  exports: [ProductsService, CatalogService],
})
export class ProductsModule {}
