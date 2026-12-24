import { Injectable, NotFoundException } from '@nestjs/common'
import { toPageWindow, type Page } from '@/common/pagination'
import { ProductsService } from '@/modules/products'
import type { User } from '@/modules/users'
import { OrdersRepository } from './orders.repository'
import type { MyOrdersInput, OrderTokenInput } from './orders.input'
import { toOrder, toOrderDetails, toOrdersWithItems } from './orders.utils'
import { ORDER_NOT_FOUND_MESSAGE } from './orders.constants'
import type {
  Order,
  OrderDetails,
  OrderRow,
  OrderWithItems,
} from './orders.types'

@Injectable()
export class OrderHistoryService {
  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly productsService: ProductsService,
  ) {}

  async findOwnPage(user: User, input: MyOrdersInput): Promise<Page<Order>> {
    const { items: rows, total } = await this.ordersRepository.findOwnedPage(
      user,
      toPageWindow(input),
    )

    const orders = await this.loadItems(rows)

    return { items: orders.map(toOrder), total }
  }

  async findOwn(user: User, id: string): Promise<OrderDetails> {
    const rows = await this.ordersRepository.findOwned(id, user)

    return this.loadFirstDetails(rows)
  }

  async findByToken({ token }: OrderTokenInput): Promise<OrderDetails> {
    const rows = await this.ordersRepository.findByToken(token)

    return this.loadFirstDetails(rows)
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

    const slugs = await this.productsService.findSlugsOnSale(productIds)

    return orders.map((order) => toOrderDetails(order, slugs))
  }

  private async loadFirstDetails(rows: OrderRow[]): Promise<OrderDetails> {
    const [order] = await this.loadDetails(rows)

    if (!order) throw new NotFoundException(ORDER_NOT_FOUND_MESSAGE)

    return order
  }
}
