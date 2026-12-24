import { Module } from '@nestjs/common'
import { ProductsModule } from '@/modules/catalog/products'
import { FavoritesResolver } from './favorites.resolver'
import { FavoritesService } from './favorites.service'
import { FavoritesRepository } from './favorites.repository'

@Module({
  imports: [ProductsModule],
  providers: [FavoritesResolver, FavoritesService, FavoritesRepository],
})
export class FavoritesModule {}
