import { Module } from '@nestjs/common'
import { CategoriesModule } from '@/modules/categories'
import { UploadsModule } from '@/modules/uploads'
import { CatalogResolver } from './catalog.resolver'
import { ProductsResolver } from './products.resolver'
import { CatalogService } from './catalog.service'
import { ProductPhotosService } from './product-photos.service'
import { ProductsService } from './products.service'
import { CatalogRepository } from './catalog.repository'
import { ProductPhotosRepository } from './product-photos.repository'
import { ProductsRepository } from './products.repository'

@Module({
  imports: [CategoriesModule, UploadsModule],
  providers: [
    ProductsResolver,
    ProductsService,
    ProductPhotosService,
    ProductsRepository,
    ProductPhotosRepository,
    CatalogResolver,
    CatalogService,
    CatalogRepository,
  ],
  exports: [ProductsService, CatalogService],
})
export class ProductsModule {}
