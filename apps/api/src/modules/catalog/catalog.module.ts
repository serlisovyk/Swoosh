import { Module } from '@nestjs/common'
import { CategoriesModule } from '@/modules/catalog/categories'
import { FavoritesModule } from '@/modules/catalog/favorites'
import { ProductsModule } from '@/modules/catalog/products'
import { ReviewsModule } from '@/modules/catalog/reviews'

@Module({
  imports: [CategoriesModule, ProductsModule, FavoritesModule, ReviewsModule],
})
export class CatalogModule {}
