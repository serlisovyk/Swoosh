import { Args, Query, Resolver } from '@nestjs/graphql'
import { Public } from '@/common/access'
import { CategoriesService } from './categories.service'
import { CategorySlugArgs } from './categories.input'
import { Category } from './categories.types'

@Resolver()
export class CategoriesResolver {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Public()
  @Query(() => [Category])
  categories(): Promise<Category[]> {
    return this.categoriesService.findAll()
  }

  @Public()
  @Query(() => Category)
  category(@Args() { slug }: CategorySlugArgs): Promise<Category> {
    return this.categoriesService.findBySlug(slug)
  }
}
