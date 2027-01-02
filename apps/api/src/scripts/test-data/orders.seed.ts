import { NotFoundException, type INestApplicationContext } from '@nestjs/common'
import { ShopService } from '@/modules/platform/shop'
import { CartService } from '@/modules/sales/cart'
import { DELIVERY_METHOD } from '@/modules/sales/delivery'
import {
  ORDER_STATUS,
  OrderHistoryService,
  OrderInput,
  OrdersService,
  OrderStatusService,
  type Order,
  PAYMENT_METHOD,
} from '@/modules/sales/orders'
import { toInput } from './seed.utils'
import { toRequestId } from './test-data.utils'
import type { OrderRequest } from './test-data.types'

async function findOrder(history: OrderHistoryService, requestId: string) {
  try {
    return await history.findByRequest({ requestId })
  } catch (error) {
    if (!(error instanceof NotFoundException)) throw error

    return
  }
}

async function createOrder(
  app: INestApplicationContext,
  { user, person, products }: OrderRequest,
  requestId: string,
) {
  const cartService = app.get(CartService)
  const visitor = { userId: user.id, token: undefined }

  let expectedTotal = 0

  for (const { colors } of products) {
    const size = colors
      .flatMap(({ sizes }) => sizes)
      .find(({ stock }) => stock > 0)

    if (!size) continue

    const item = { sizeId: size.id, quantity: 1 }
    const { cart } = await cartService.add(visitor, item)

    expectedTotal = cart.total
  }

  const [shop] = await app.get(ShopService).findOpenShops()

  const input = await toInput(OrderInput, {
    email: user.email,
    requestId,
    expectedTotal,
    firstName: person.firstName,
    lastName: person.lastName,
    phone: person.phone,
    deliveryMethod: DELIVERY_METHOD.PICKUP,
    shopId: shop?.id,
    paymentMethod: PAYMENT_METHOD.CASH,
  })

  return app.get(OrdersService).create(visitor, input)
}

async function ensureOrder(
  app: INestApplicationContext,
  request: OrderRequest,
  requestId: string,
  savedOrder: Order | undefined,
) {
  if (savedOrder) return savedOrder

  return createOrder(app, request, requestId)
}

export async function placeOrder(
  app: INestApplicationContext,
  request: OrderRequest,
): Promise<boolean> {
  const { user, products, author, isCompleted } = request

  if (products.length === 0) return false

  const requestId = toRequestId([user.email, ...products.map(({ id }) => id)])

  const savedOrder = await findOrder(app.get(OrderHistoryService), requestId)

  const order = await ensureOrder(app, request, requestId, savedOrder)

  if (isCompleted && order.status === ORDER_STATUS.PROCESSING) {
    const status = { status: ORDER_STATUS.COMPLETED }

    await app.get(OrderStatusService).change(order.id, status, author)
  }

  return !savedOrder
}
