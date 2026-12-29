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
  @Query(() => CatalogPage, {
    description: 'The cards of the products on sale that match every filter',
  })
  products(
    @Args('input', { description: 'The filters, the order and the page' })
    input: ProductsInput,
  ): Promise<Page<CatalogProduct>> {
    return this.catalogService.findPage(input)
  }

  @Public()
  @Query(() => CatalogPage, {
    description:
      'The cards of the listed products; unknown ones, drafts and withdrawn ones are skipped',
  })
  productsByIds(
    @Args('input', { description: 'The ids and the page' })
    input: ProductsByIdsInput,
  ): Promise<Page<CatalogProduct>> {
    return this.catalogService.findPageByIds(input.productIds, input)
  }

  @Public()
  @Query(() => ProductFilters, {
    description:
      'The values the filters of products can take, of everything on sale',
  })
  productFilters(): Promise<ProductFilters> {
    return this.catalogService.findFilters()
  }

  @ResolveField(() => Int, {
    description:
      'The share of oldPrice taken off, from 1 to 99; 0 without oldPrice',
  })
  discountPercent(@Parent() { price, oldPrice }: CatalogProduct): number {
    return toDiscountPercent(price, oldPrice)
  }
}
