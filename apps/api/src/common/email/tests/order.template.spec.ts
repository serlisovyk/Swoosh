import { createElement } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, toPlainText } from 'react-email'
import type { OrderTemplateProps } from '../email.types'
import { OrderTemplate } from '../templates/order'

const ORDER_URL = 'http://localhost:3100/order?token=a-token'

const PROPS: OrderTemplateProps = {
  number: 10_001,
  createdAt: '2026-12-24T12:00:00.000Z',
  items: [
    {
      name: 'Air Max',
      color: 'White',
      size: 42.5,
      price: 9000,
      quantity: 2,
      sum: 18_000,
    },
  ],
  subtotal: 24_000,
  discount: 6000,
  promoCode: 'SALE',
  promoDiscount: 1800,
  deliveryPrice: 1000,
  total: 17_200,
  delivery: 'Курьер',
  payment: 'Наличными',
  shop: null,
  orderUrl: ORDER_URL,
  shopUrl: 'http://localhost:3100',
}

async function renderOrder(
  changes: Partial<OrderTemplateProps> = {},
): Promise<string> {
  const html = await render(
    createElement(OrderTemplate, { ...PROPS, ...changes }),
  )

  return toPlainText(html, { wordwrap: false })
}

describe('OrderTemplate', () => {
  test('shows the order and the link that opens it', async () => {
    const text = await renderOrder()

    expect(text).toContain('Заказ № 10001 от December 24, 2026 принят')
    expect(text).toContain('Air Max, White, размер 42.5: 2 × $90 = $180')
    expect(text).toContain('Товары: $240')
    expect(text).toContain('Скидка: −$60')
    expect(text).toContain('Промокод SALE: −$18')
    expect(text).toContain('Доставка: $10')
    expect(text).toContain('Итого: $172')
    expect(text).toContain('Способ доставки: Курьер')
    expect(text).toContain('Способ оплаты: Наличными')
    expect(text).toContain(`${ORDER_URL}\n`)
    expect(text).not.toContain('аккаунт')
    expect(text).not.toContain('Магазин:')
  })

  test('leaves out the discounts an order does not have', async () => {
    const text = await renderOrder({
      discount: 0,
      promoCode: null,
      promoDiscount: 0,
    })

    expect(text).not.toContain('Скидка')
    expect(text).not.toContain('Промокод')
  })

  test('shows the shop of a pickup', async () => {
    const shop = { name: 'Swoosh', address: 'ул. Садовая, 45' }

    const text = await renderOrder({ shop })

    expect(text).toContain('Магазин: Swoosh, ул. Садовая, 45')
  })

  test.each([
    ['CREATED' as const, 'Аккаунт создан'],
    ['TAKEN' as const, 'уже есть аккаунт'],
  ])('tells what happened with a %s account', async (account, sentence) => {
    expect(await renderOrder({ account })).toContain(sentence)
  })
})
