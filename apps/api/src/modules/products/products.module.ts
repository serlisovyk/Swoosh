import { Module } from '@nestjs/common'
import { CategoriesModule } from '@/modules/categories'
import { UploadsModule } from '@/modules/uploads'
import { ProductsResolver } from './products.resolver'
import { ProductPhotosService } from './product-photos.service'
import { ProductsService } from './products.service'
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
  ],
})
export class ProductsModule {}
