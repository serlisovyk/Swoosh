import { randomUUID } from 'node:crypto'
import type { INestApplicationContext } from '@nestjs/common'
import { ShopService } from '@/modules/platform/shop'
import { CartService } from '@/modules/sales/cart'
import { DELIVERY_METHOD } from '@/modules/sales/delivery'
import {
  ORDER_STATUS,
  OrdersService,
  OrderStatusService,
  PAYMENT_METHOD,
} from '@/modules/sales/orders'
import type { OrderRequest } from './test-data.types'

async function fillCart(
  app: INestApplicationContext,
  { user, products }: OrderRequest,
): Promise<number> {
  const visitor = { userId: user.id, token: undefined }

  let total = 0

  for (const { name, colors } of products) {
    const size = colors
      .flatMap(({ sizes }) => sizes)
      .find(({ stock }) => stock > 0)

    if (!size) throw new Error(`${name} is sold out`)

    const item = { sizeId: size.id, quantity: 1 }
    const { cart } = await app.get(CartService).add(visitor, item)

    total = cart.total
  }

  return total
}

export async function placeCompletedOrder(
  app: INestApplicationContext,
  request: OrderRequest,
): Promise<void> {
  const { user, person, author } = request
  const { email, firstName, lastName, phone } = person

  const expectedTotal = await fillCart(app, request)
  const [shop] = await app.get(ShopService).findOpenShops()

  const order = await app.get(OrdersService).create(
    { userId: user.id, token: undefined },
    {
      email,
      requestId: randomUUID(),
      expectedTotal,
      firstName,
      lastName,
      phone,
      deliveryMethod: DELIVERY_METHOD.PICKUP,
      shopId: shop?.id,
      paymentMethod: PAYMENT_METHOD.CASH,
    },
  )

  await app
    .get(OrderStatusService)
    .change(order.id, { status: ORDER_STATUS.COMPLETED }, author)
}
