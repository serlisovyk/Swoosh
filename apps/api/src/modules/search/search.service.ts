import { Injectable } from '@nestjs/common'
import type { Page } from '@/common/pagination'
import { ProductsService, type Product } from '@/modules/catalog/products'
import { ContactRequestsService } from '@/modules/forms/contact-requests'
import { IndividualOrdersService } from '@/modules/forms/individual-orders'
import { USER_ROLE, type UserRole } from '@/modules/identity/users'
import { OrderHistoryService } from '@/modules/sales/orders'
import type { AdminSearch } from './search.models'
import { SEARCH_GROUP_PAGE } from './search.constants'

@Injectable()
export class SearchService {
  constructor(
    private readonly orderHistoryService: OrderHistoryService,
    private readonly individualOrdersService: IndividualOrdersService,
    private readonly contactRequestsService: ContactRequestsService,
    private readonly productsService: ProductsService,
  ) {}

  async findForStaff(text: string, role: UserRole): Promise<AdminSearch> {
    const input = { ...SEARCH_GROUP_PAGE, search: text }

    const [orders, individualOrders, contactRequests, products] =
      await Promise.all([
        this.orderHistoryService.findPage(input),
        this.individualOrdersService.findPage(input),
        this.contactRequestsService.findPage(input),
        this.findProducts(text, role),
      ])

    return { orders, individualOrders, contactRequests, products }
  }

  private async findProducts(
    text: string,
    role: UserRole,
  ): Promise<Page<Product> | null> {
    if (role !== USER_ROLE.ADMIN) return null

    return this.productsService.findPage({
      ...SEARCH_GROUP_PAGE,
      search: text,
    })
  }
}
