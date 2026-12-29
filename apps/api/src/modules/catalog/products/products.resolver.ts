import {
  Args,
  Int,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql'
import { CurrentUser, Public } from '@/common/access'
import { IdArg } from '@/common/graphql'
import type { Page } from '@/common/pagination'
import { Roles, USER_ROLE, type User } from '@/modules/identity/users'
import { ProductsService } from './products.service'
import { AdminProductsInput } from './products-list.input'
import {
  ProductInput,
  ProductSlugArgs,
  StockInput,
  UpdateProductInput,
} from './products.input'
import { Product, ProductSize, ProductsPage } from './products.models'
import { toDiscountPercent } from './products.utils'

@Resolver(() => Product)
export class ProductsResolver {
  constructor(private readonly productsService: ProductsService) {}

  @Public()
  @Query(() => Product, {
    description:
      'A product, also one that is withdrawn from sale; a draft is not found',
  })
  product(@Args() { slug }: ProductSlugArgs): Promise<Product> {
    return this.productsService.findBySlug(slug)
  }

  @Public()
  @Query(() => Product, {
    description:
      'A product by its id, drafts and withdrawn ones included, for the admin panel; anyone may call it',
  })
  adminProduct(@IdArg() id: string): Promise<Product> {
    return this.productsService.findById(id)
  }

  @Public()
  @Query(() => ProductsPage, {
    description:
      'Every product, drafts and withdrawn ones included, with the exact stock, for the admin panel; anyone may call it',
  })
  adminProducts(
    @Args('input', { description: 'Which products, in what order and page' })
    input: AdminProductsInput,
  ): Promise<Page<Product>> {
    return this.productsService.findPage(input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Product, {
    description:
      'Creates a draft with no stock: no buyer finds it until it is published; for administrators',
  })
  createProduct(
    @CurrentUser() user: User,
    @Args('input', { description: 'The new product' }) input: ProductInput,
  ): Promise<Product> {
    return this.productsService.create(input, user)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Product, {
    description: 'Changes the sent fields of a product; for administrators',
  })
  updateProduct(
    @CurrentUser() user: User,
    @IdArg() id: string,
    @Args('input', { description: 'The fields to change' })
    input: UpdateProductInput,
  ): Promise<Product> {
    return this.productsService.update(id, input, user)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => [ProductSize], {
    description:
      'Adds to or takes off the stock of sizes and gives them back in the order sent; for administrators',
  })
  changeStock(
    @CurrentUser() user: User,
    @Args('input', { description: 'The changes of the stock' })
    input: StockInput,
  ): Promise<ProductSize[]> {
    return this.productsService.changeStock(input, user)
  }

  @ResolveField(() => Int, {
    description:
      'The share of oldPrice taken off, from 1 to 99; 0 without oldPrice',
  })
  discountPercent(@Parent() { price, oldPrice }: Product): number {
    return toDiscountPercent(price, oldPrice)
  }
}
