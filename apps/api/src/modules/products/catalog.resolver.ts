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
import { CatalogService } from './catalog.service'
import { ProductsInput } from './catalog.input'
import { toDiscountPercent } from './products.utils'
import { CatalogPage, CatalogProduct, ProductFilters } from './catalog.types'

@Resolver(() => CatalogProduct)
export class CatalogResolver {
  constructor(private readonly catalogService: CatalogService) {}

  @Public()
  @Query(() => CatalogPage)
  products(@Args('input') input: ProductsInput): Promise<Page<CatalogProduct>> {
    return this.catalogService.findPage(input)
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
