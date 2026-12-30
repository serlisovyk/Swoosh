import { Module } from '@nestjs/common'
import { CategoriesModule } from '@/modules/catalog/categories'
import { PhotosModule } from '@/modules/platform/photos'
import { ProductsResolver } from './products.resolver'
import { ProductColorsService } from './product-colors.service'
import { ProductsService } from './products.service'
import { ProductRatingsRepository } from './product-ratings.repository'
import { ProductsRepository } from './products.repository'
import { CatalogResolver, CatalogService, CatalogRepository } from './catalog'
import { ProductCsvService } from './csv'
import { ProductsJournalService } from './journal'
import { ProductPhotosService, ProductPhotosRepository } from './photos'

@Module({
  imports: [CategoriesModule, PhotosModule],
  providers: [
    ProductsResolver,
    ProductsService,
    ProductColorsService,
    ProductCsvService,
    ProductsJournalService,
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
