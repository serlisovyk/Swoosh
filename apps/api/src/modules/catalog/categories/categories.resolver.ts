import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql'
import { CurrentUser, Public } from '@/common/access'
import { IdArg } from '@/common/graphql'
import { Roles, USER_ROLE, type User } from '@/modules/identity/users'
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
  @Query(() => [Category], {
    description: 'All categories by position, then by name, at most 100',
  })
  categories(): Promise<Category[]> {
    return this.categoriesService.findAll()
  }

  @Public()
  @Query(() => Category, { description: 'The category with this slug' })
  category(@Args() { slug }: CategorySlugArgs): Promise<Category> {
    return this.categoriesService.findBySlug(slug)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Category, {
    description: 'Creates a category, the last of the list; for administrators',
  })
  createCategory(
    @Args('input', { description: 'The new category' }) input: CategoryInput,
    @CurrentUser() user: User,
  ): Promise<Category> {
    return this.categoriesService.create(input, user)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Category, {
    description: 'Changes the sent fields of a category; for administrators',
  })
  updateCategory(
    @IdArg() id: string,
    @Args('input', { description: 'The fields to change' })
    input: UpdateCategoryInput,
    @CurrentUser() user: User,
  ): Promise<Category> {
    return this.categoriesService.update(id, input, user)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => [Category], {
    description:
      'Puts a category at this place of the list and numbers the rest again, and answers with the whole list; for administrators',
  })
  moveCategory(
    @IdArg() id: string,
    @Args('place', {
      type: () => Int,
      description:
        'The place in the list, counted from one, at most 100; a place past the end is the last one',
    })
    place: number,
    @CurrentUser() user: User,
  ): Promise<Category[]> {
    return this.categoriesService.move(id, place, user)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Boolean, {
    description:
      'Deletes a category that has no products, drafts and withdrawn ones included; for administrators',
  })
  async deleteCategory(
    @IdArg() id: string,
    @CurrentUser() user: User,
  ): Promise<boolean> {
    await this.categoriesService.delete(id, user)

    return true
  }
}
