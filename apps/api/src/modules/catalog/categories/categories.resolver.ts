import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Public } from '@/common/access'
import { IdArg } from '@/common/graphql'
import { Roles, USER_ROLE } from '@/modules/identity/users'
import { CategoriesService } from './categories.service'
import {
  CategoryInput,
  CategorySlugArgs,
  UpdateCategoryInput,
} from './categories.input'
import { Category } from './categories.models'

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

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Category)
  createCategory(@Args('input') input: CategoryInput): Promise<Category> {
    return this.categoriesService.create(input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Category)
  updateCategory(
    @IdArg() id: string,
    @Args('input') input: UpdateCategoryInput,
  ): Promise<Category> {
    return this.categoriesService.update(id, input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Boolean)
  async deleteCategory(@IdArg() id: string): Promise<boolean> {
    await this.categoriesService.delete(id)

    return true
  }
}
