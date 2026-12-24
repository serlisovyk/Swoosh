import { Module } from '@nestjs/common'
import { CategoriesResolver } from './categories.resolver'
import { CategoriesService } from './categories.service'
import { CategoriesRepository } from './categories.repository'

@Module({
  providers: [CategoriesResolver, CategoriesService, CategoriesRepository],
  exports: [CategoriesService],
})
export class CategoriesModule {}
