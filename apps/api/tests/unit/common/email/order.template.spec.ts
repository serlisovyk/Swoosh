import { createElement } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, toPlainText } from 'react-email'
import type { OrderTemplateProps } from '@/common/email/email.types'
import { OrderTemplate } from '@/common/email/templates/order'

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
  delivery: 'Courier',
  payment: 'Cash',
  shop: null,
  isPaymentDue: false,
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

    expect(text).toContain(
      'We received your order #10001 on December 24, 2026.',
    )
    expect(text).toContain('Air Max, White, size 42.5: 2 × $90 = $180')
    expect(text).toContain('Subtotal: $240')
    expect(text).toContain('Discount: −$60')
    expect(text).toContain('Promo code SALE: −$18')
    expect(text).toContain('Delivery: $10')
    expect(text).toContain('Total: $172')
    expect(text).toContain('Delivery method: Courier')
    expect(text).toContain('Payment method: Cash')
    expect(text).toContain(`${ORDER_URL}\n`)
    expect(text).not.toContain('account')
    expect(text).not.toContain('Store:')
    expect(text).not.toContain('waiting for the payment')
  })

  test('leaves out the discounts an order does not have', async () => {
    const text = await renderOrder({
      discount: 0,
      promoCode: null,
      promoDiscount: 0,
    })

    expect(text).not.toContain('Discount')
    expect(text).not.toContain('Promo code')
  })

  test('says that an unpaid online order waits for the payment', async () => {
    const text = await renderOrder({ isPaymentDue: true })

    expect(text).toContain(
      'Your order is waiting for the payment: pay on its page within 2 hours, or it will be canceled.',
    )
  })

  test('shows the shop of a pickup', async () => {
    const shop = { name: 'Swoosh', address: '45 Garden Street' }

    const text = await renderOrder({ shop })

    expect(text).toContain('Store: Swoosh, 45 Garden Street')
  })

  test.each([
    ['CREATED' as const, 'We created your account'],
    ['TAKEN' as const, 'already has an account'],
  ])('tells what happened with a %s account', async (account, sentence) => {
    expect(await renderOrder({ account })).toContain(sentence)
  })
})
