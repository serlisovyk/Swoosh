import { Injectable } from '@nestjs/common'
import type { Page } from '@/common/pagination'
import { ProductsService, type Product } from '@/modules/catalog/products'
import { ContactRequestsService } from '@/modules/forms/contact-requests'
import { IndividualOrdersService } from '@/modules/forms/individual-orders'
import {
  USER_ROLE,
  UsersService,
  type User,
  type UserRole,
} from '@/modules/identity/users'
import {
  OrderHistoryService,
  toOrderNumber,
  type GuestOrdersPage,
} from '@/modules/sales/orders'
import type { AdminSearch, GuestSearch } from './search.models'
import { NO_GUEST_ORDERS, SEARCH_GROUP_PAGE } from './search.constants'

@Injectable()
export class SearchService {
  constructor(
    private readonly orderHistoryService: OrderHistoryService,
    private readonly individualOrdersService: IndividualOrdersService,
    private readonly contactRequestsService: ContactRequestsService,
    private readonly productsService: ProductsService,
    private readonly usersService: UsersService,
  ) {}

  async findForStaff(text: string, role: UserRole): Promise<AdminSearch> {
    const input = { ...SEARCH_GROUP_PAGE, search: text }

    const [orders, individualOrders, contactRequests, products, customers] =
      await Promise.all([
        this.orderHistoryService.findPage(input),
        this.individualOrdersService.findPage(input),
        this.contactRequestsService.findPage(input),
        this.findProducts(text, role),
        this.findCustomers(text, role),
      ])

    return { orders, individualOrders, contactRequests, products, customers }
  }

  async findForGuest(text: string): Promise<GuestSearch> {
    const [orders, products] = await Promise.all([
      this.findGuestOrders(text),
      this.productsService.findPage({ ...SEARCH_GROUP_PAGE, search: text }),
    ])

    return { orders, products }
  }

  private async findGuestOrders(text: string): Promise<GuestOrdersPage> {
    const number = toOrderNumber(text)

    if (!number) return NO_GUEST_ORDERS

    return this.orderHistoryService.findPageForGuest({
      ...SEARCH_GROUP_PAGE,
      number,
    })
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

  private async findCustomers(
    text: string,
    role: UserRole,
  ): Promise<Page<User> | null> {
    if (role !== USER_ROLE.ADMIN) return null

    return this.usersService.findPage({
      ...SEARCH_GROUP_PAGE,
      search: text,
      roles: [USER_ROLE.USER],
    })
  }
}
