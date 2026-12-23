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
import { IdArg } from '@/common/graphql'
import type { Page } from '@/common/pagination'
import { Roles, USER_ROLE } from '@/modules/users'
import { ProductsService } from './products.service'
import {
  AdminProductsInput,
  ProductInput,
  ProductSlugArgs,
  StockInput,
  UpdateProductInput,
} from './products.input'
import { toDiscountPercent } from './products.utils'
import { Product, ProductSize, ProductsPage } from './products.types'

@Resolver(() => Product)
export class ProductsResolver {
  constructor(private readonly productsService: ProductsService) {}

  @Public()
  @Query(() => Product)
  product(@Args() { slug }: ProductSlugArgs): Promise<Product> {
    return this.productsService.findBySlug(slug)
  }

  @Roles(USER_ROLE.ADMIN)
  @Query(() => ProductsPage)
  adminProducts(
    @Args('input') input: AdminProductsInput,
  ): Promise<Page<Product>> {
    return this.productsService.findPage(input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Product)
  createProduct(@Args('input') input: ProductInput): Promise<Product> {
    return this.productsService.create(input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Product)
  updateProduct(
    @IdArg() id: string,
    @Args('input') input: UpdateProductInput,
  ): Promise<Product> {
    return this.productsService.update(id, input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => ProductSize)
  changeStock(
    @IdArg() id: string,
    @Args('input') input: StockInput,
  ): Promise<ProductSize> {
    return this.productsService.changeStock(id, input)
  }

  @ResolveField(() => Int)
  discountPercent(@Parent() { price, oldPrice }: Product): number {
    return toDiscountPercent(price, oldPrice)
  }
}
