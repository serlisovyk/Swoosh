import {
  Args,
  Int,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql'
import { Public } from '@/common/access'
import type { Page } from '@/common/pagination'
import { toDiscountPercent } from '../products.utils'
import { CatalogService } from './catalog.service'
import { ProductsByIdsInput, ProductsInput } from './catalog.input'
import { CatalogPage, CatalogProduct, ProductFilters } from './catalog.models'

@Resolver(() => CatalogProduct)
export class CatalogResolver {
  constructor(private readonly catalogService: CatalogService) {}

  @Public()
  @Query(() => CatalogPage)
  products(@Args('input') input: ProductsInput): Promise<Page<CatalogProduct>> {
    return this.catalogService.findPage(input)
  }

  @Public()
  @Query(() => CatalogPage)
  productsByIds(
    @Args('input') input: ProductsByIdsInput,
  ): Promise<Page<CatalogProduct>> {
    return this.catalogService.findPageByIds(input.productIds, input)
  }

  @Public()
  @Query(() => ProductFilters)
  productFilters(): Promise<ProductFilters> {
    return this.catalogService.findFilters()
  }

  @ResolveField(() => Int)
  discountPercent(@Parent() { price, oldPrice }: CatalogProduct): number {
    return toDiscountPercent(price, oldPrice)
  }
}
