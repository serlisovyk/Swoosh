import { Injectable, NotFoundException } from '@nestjs/common'
import { toPageWindow, type Page } from '@/common/pagination'
import { ProductsService } from '@/modules/catalog/products'
import { UsersService, type User } from '@/modules/identity/users'
import { ShopService } from '@/modules/platform/shop'
import { toEveryStatusCount } from '@/shared/utils'
import { OrdersRepository } from './orders.repository'
import type {
  AdminOrdersInput,
  GuestOrdersInput,
  MyOrdersInput,
  OrderRequestInput,
  OrderTokenInput,
} from './orders.input'
import type {
  AdminOrder,
  GuestOrder,
  GuestOrdersPage,
  Order,
  OrderDetails,
  OrderDetailsPage,
  OrderStatusAuthor,
} from './orders.models'
import {
  toGuestOrder,
  toOrder,
  toOrderDetails,
  toOrdersWithItems,
} from './orders.utils'
import { ORDER_STATUS } from './orders.enums'
import { ORDER_NOT_FOUND_MESSAGE } from './orders.constants'
import type {
  OrderRow,
  OrderSummary,
  OrderTotals,
  OrderWithItems,
} from './orders.types'

@Injectable()
export class OrderHistoryService {
  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly productsService: ProductsService,
    private readonly usersService: UsersService,
    private readonly shopService: ShopService,
  ) {}

  sumSince(since: Date): Promise<OrderTotals> {
    return this.ordersRepository.sumPlacedSince(since)
  }

  summarizeOwn(user: User): Promise<OrderSummary> {
    return this.ordersRepository.summarizeOwned(user)
  }

  async findOwnPage(user: User, input: MyOrdersInput): Promise<Page<Order>> {
    const { items: rows, total } = await this.ordersRepository.findOwnedPage(
      user,
      toPageWindow(input),
    )

    const [orders, hoursByShopId] = await Promise.all([
      this.loadItems(rows),
      this.findHours(rows),
    ])

    const items = orders.map((order) => toOrder(order, hoursByShopId))

    return { items, total }
  }

  async findOwn(user: User, id: string): Promise<OrderDetails> {
    const rows = await this.ordersRepository.findOwned(id, user)

    return this.loadFirstDetails(rows)
  }

  async findByToken({ token }: OrderTokenInput): Promise<OrderDetails> {
    const rows = await this.ordersRepository.findByToken(token)

    return this.loadFirstDetails(rows)
  }

  async findByRequest({ requestId }: OrderRequestInput): Promise<Order> {
    const rows = await this.ordersRepository.findByRequest(requestId)

    const [order] = await this.loadItems(rows)

    if (!order) throw new NotFoundException(ORDER_NOT_FOUND_MESSAGE)

    const hoursByShopId = await this.findHours(rows)

    return toOrder(order, hoursByShopId)
  }

  async findPageForGuest(input: GuestOrdersInput): Promise<GuestOrdersPage> {
    const { items, total, statusCounts } = await this.findPage(input)

    return { items: items.map(toGuestOrder), total, statusCounts }
  }

  async findForGuest(id: string): Promise<GuestOrder> {
    const rows = await this.ordersRepository.findById(id)

    const order = await this.loadFirstDetails(rows)

    return toGuestOrder(order)
  }

  async findPage(
    input: AdminOrdersInput | GuestOrdersInput,
  ): Promise<OrderDetailsPage> {
    const { status, ...filter } = input

    const [{ items: rows, total }, counts] = await Promise.all([
      this.ordersRepository.findPage(input, toPageWindow(input)),
      this.ordersRepository.countByStatus(filter),
    ])

    const items = await this.loadDetails(rows)

    const statuses = Object.values(ORDER_STATUS)
    const statusCounts = toEveryStatusCount(statuses, counts)

    return { items, total, statusCounts }
  }

  async findById(id: string): Promise<AdminOrder> {
    const [row] = await this.ordersRepository.findById(id)

    if (!row) throw new NotFoundException(ORDER_NOT_FOUND_MESSAGE)

    const order = await this.loadFirstDetails([row])

    const { statusChangedAt, note, noteVersion } = row
    const statusChangedBy = await this.findAuthor(row.statusChangedBy)

    const customerId = await this.findCustomerId(row)

    const staffFields = {
      statusChangedAt,
      statusChangedBy,
      note,
      noteVersion,
      customerId,
    }

    return Object.assign(order, staffFields)
  }

  private async findAuthor(
    userId: string | null,
  ): Promise<OrderStatusAuthor | null> {
    if (!userId) return null

    const user = await this.usersService.findById(userId)

    if (!user) return null

    return { name: user.name, email: user.email }
  }

  private async findCustomerId({
    userId,
    email,
  }: OrderRow): Promise<string | null> {
    if (userId) return userId

    const ownerId = await this.usersService.findConfirmedIdByEmail(email)

    return ownerId ?? null
  }

  private findHours(rows: OrderRow[]): Promise<Map<string, string>> {
    const shopIds = rows.map(({ shopId }) => shopId)

    return this.shopService.findOpeningHours(shopIds)
  }

  private async loadItems(rows: OrderRow[]): Promise<OrderWithItems[]> {
    const orderIds = rows.map(({ id }) => id)

    const items = await this.ordersRepository.findItems(orderIds)

    return toOrdersWithItems(rows, items)
  }

  private async loadDetails(rows: OrderRow[]): Promise<OrderDetails[]> {
    const orders = await this.loadItems(rows)

    const productIds = orders.flatMap(({ items }) =>
      items.map(({ productId }) => productId),
    )

    const [hoursByShopId, slugs, photos] = await Promise.all([
      this.findHours(rows),
      this.productsService.findSlugsOnSale(productIds),
      this.productsService.findMainPhotos(productIds),
    ])

    return orders.map((order) =>
      toOrderDetails(order, hoursByShopId, slugs, photos),
    )
  }

  private async loadFirstDetails(rows: OrderRow[]): Promise<OrderDetails> {
    const [order] = await this.loadDetails(rows)

    if (!order) throw new NotFoundException(ORDER_NOT_FOUND_MESSAGE)

    return order
  }
}
