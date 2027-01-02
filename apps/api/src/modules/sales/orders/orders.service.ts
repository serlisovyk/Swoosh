import { Injectable } from '@nestjs/common'
import { FIELD_ERROR_CODE, ONLINE_PAYMENT_MAX } from '@swoosh/shared'
import { DatabaseService, type Transaction } from '@/common/database'
import { EmailService, ORDER_ACCOUNT } from '@/common/email'
import { TelegramService } from '@/common/telegram'
import { ValidationException } from '@/common/validation'
import { ProductsService } from '@/modules/catalog/products'
import { AuthService } from '@/modules/identity/auth'
import { UsersService, type User } from '@/modules/identity/users'
import {
  NOTIFICATION_EVENT,
  NotificationsService,
} from '@/modules/platform/notifications'
import {
  ShopService,
  toHoursByShopId,
  type PickupShopRow,
} from '@/modules/platform/shop'
import {
  CART_ITEM_STATE,
  CartCheckoutService,
  CartJoinService,
  type Visitor,
} from '@/modules/sales/cart'
import { DELIVERY_METHOD, toDeliveryPrice } from '@/modules/sales/delivery'
import { OrdersRepository } from './orders.repository'
import type { OrderInput } from './orders.input'
import type { Order } from './orders.models'
import {
  findOrderInputErrors,
  toNewAccount,
  toOrderLines,
  toOrderRow,
} from './order-input.utils'
import { toOrderAccount, toOrderLetter } from './order-letter.utils'
import { toOrder, toOrderSums } from './orders.utils'
import { PAYMENT_METHOD } from './orders.enums'
import type { OrderWithItems } from './orders.types'

@Injectable()
export class OrdersService {
  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly cartJoinService: CartJoinService,
    private readonly cartCheckoutService: CartCheckoutService,
    private readonly productsService: ProductsService,
    private readonly usersService: UsersService,
    private readonly authService: AuthService,
    private readonly emailService: EmailService,
    private readonly telegramService: TelegramService,
    private readonly notificationsService: NotificationsService,
    private readonly shopService: ShopService,
    private readonly databaseService: DatabaseService,
  ) {}

  hasCompletedOrderWithProduct(
    user: User,
    productId: string,
  ): Promise<boolean> {
    return this.ordersRepository.hasCompletedOrderWithProduct(user, productId)
  }

  lockPlacedBy(userId: string, transaction: Transaction): Promise<void> {
    return this.ordersRepository.lockByUserId(userId, transaction)
  }

  async create(visitor: Visitor, input: OrderInput): Promise<Order> {
    await this.checkInput(input, Boolean(visitor.userId))

    const passwordHash = input.password
      ? await this.usersService.hashPassword(input.password)
      : undefined

    await this.cartJoinService.joinGuestCart(visitor)

    return this.databaseService.db.transaction(async (transaction) => {
      const isCartLocked = await this.cartCheckoutService.lockForOrder(
        visitor,
        transaction,
      )

      const repeated = await this.findRepeated(input.requestId, transaction)

      if (repeated) return this.toRepeatedOrder(repeated, transaction)

      const shop = await this.findShop(input, transaction)

      if (!isCartLocked) {
        throw new ValidationException({ cart: FIELD_ERROR_CODE.REQUIRED })
      }

      return this.checkOut(visitor, input, shop, passwordHash, transaction)
    })
  }

  private async checkInput(
    input: OrderInput,
    isSignedIn: boolean,
  ): Promise<void> {
    const errors = findOrderInputErrors(input, isSignedIn)

    if (Object.keys(errors).length === 0) return

    const { deliveryMethod, shopId } = input

    if (deliveryMethod === DELIVERY_METHOD.PICKUP && shopId) {
      const shop = await this.shopService.findOpenShop(shopId)

      if (!shop) errors.shopId = FIELD_ERROR_CODE.INVALID
    }

    throw new ValidationException(errors)
  }

  private async findShop(
    { shopId }: OrderInput,
    transaction: Transaction,
  ): Promise<PickupShopRow | undefined> {
    if (!shopId) return

    const shop = await this.shopService.findOpenShop(shopId, transaction)

    if (!shop) {
      throw new ValidationException({ shopId: FIELD_ERROR_CODE.INVALID })
    }

    return shop
  }

  private async findRepeated(
    requestId: string,
    transaction: Transaction,
  ): Promise<OrderWithItems | undefined> {
    const [order] = await this.ordersRepository.findByRequest(
      requestId,
      transaction,
    )

    if (!order) return

    const items = await this.ordersRepository.findItems([order.id], transaction)

    return { order, items }
  }

  private async toRepeatedOrder(
    repeated: OrderWithItems,
    transaction: Transaction,
  ): Promise<Order> {
    const hoursByShopId = await this.shopService.findOpeningHours(
      [repeated.order.shopId],
      transaction,
    )

    return toOrder(repeated, hoursByShopId)
  }

  private async checkOut(
    visitor: Visitor,
    input: OrderInput,
    shop: PickupShopRow | undefined,
    passwordHash: string | undefined,
    transaction: Transaction,
  ): Promise<Order> {
    const taken = await this.cartCheckoutService.takeForOrder(
      visitor,
      transaction,
    )

    const { items, total, promoCode } = taken.cart

    if (items.length === 0) {
      throw new ValidationException({ cart: FIELD_ERROR_CODE.REQUIRED })
    }

    const isEachAvailable = items.every(
      ({ state }) => state === CART_ITEM_STATE.AVAILABLE,
    )

    if (!isEachAvailable) {
      throw new ValidationException({ cart: FIELD_ERROR_CODE.UNAVAILABLE })
    }

    const lines = toOrderLines(taken)

    const prices = await this.shopService.findSettings(transaction)

    const promoDiscount = promoCode?.discount ?? 0
    const deliveryPrice = toDeliveryPrice(input.deliveryMethod, total, prices)

    const sums = toOrderSums(lines, promoDiscount, deliveryPrice)

    if (sums.total !== input.expectedTotal) {
      throw new ValidationException({ expectedTotal: FIELD_ERROR_CODE.CHANGED })
    }

    const isPaidOnline = input.paymentMethod === PAYMENT_METHOD.ONLINE

    if (isPaidOnline && sums.total > ONLINE_PAYMENT_MAX) {
      throw new ValidationException({ paymentMethod: FIELD_ERROR_CODE.INVALID })
    }

    await this.productsService.takeStock(items, transaction)

    const userId = await this.ensureAccountId(
      visitor,
      input,
      passwordHash,
      transaction,
    )

    const row = toOrderRow(input, shop, {
      userId,
      promoCode,
      promoCodeId: taken.promoCodeId,
      deliveryPrice,
      total: sums.total,
    })

    const saved = await this.ordersRepository.insert(row, lines, transaction)

    const account = passwordHash ? toOrderAccount(userId) : undefined
    const hoursByShopId = toHoursByShopId(shop ? [shop] : [])
    const letter = toOrderLetter(saved, account, hoursByShopId)

    await this.emailService.sendOrder(letter, transaction)

    const { number, delivery } = letter

    const hasNewAccount = account === ORDER_ACCOUNT.CREATED
    const message = { number, delivery, total: sums.total, hasNewAccount }

    await this.telegramService.sendOrder(message, transaction)

    const notification = {
      event: NOTIFICATION_EVENT.ORDER_PLACED,
      subjectId: saved.order.id,
      subjectName: String(number),
    }

    await this.notificationsService.add(notification, transaction)

    return toOrder(saved, hoursByShopId)
  }

  private async ensureAccountId(
    { userId }: Visitor,
    input: OrderInput,
    passwordHash: string | undefined,
    transaction: Transaction,
  ): Promise<string | undefined> {
    if (userId) return userId

    if (!passwordHash) return

    const account = toNewAccount(input, passwordHash)

    return this.authService.openAccount(account, transaction)
  }
}
