import { Module } from '@nestjs/common'
import { CategoriesModule } from '@/modules/categories'
import { ProductsResolver } from './products.resolver'
import { ProductsService } from './products.service'
import { ProductsRepository } from './products.repository'

@Module({
  imports: [CategoriesModule],
  providers: [ProductsResolver, ProductsService, ProductsRepository],
})
export class ProductsModule {}
