import {
  Args,
  Int,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql'
import { Public } from '@/common/access'
import { Roles, USER_ROLE } from '@/modules/users'
import { ProductsService } from './products.service'
import { ProductInput, ProductSlugArgs } from './products.input'
import { toDiscountPercent } from './products.utils'
import { Product } from './products.types'

@Resolver(() => Product)
export class ProductsResolver {
  constructor(private readonly productsService: ProductsService) {}

  @Public()
  @Query(() => Product)
  product(@Args() { slug }: ProductSlugArgs): Promise<Product> {
    return this.productsService.findBySlug(slug)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Product)
  createProduct(@Args('input') input: ProductInput): Promise<Product> {
    return this.productsService.create(input)
  }

  @ResolveField(() => Int)
  discountPercent(@Parent() { price, oldPrice }: Product): number {
    return toDiscountPercent(price, oldPrice)
  }
}
