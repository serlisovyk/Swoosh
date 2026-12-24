import { createElement } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, toPlainText } from 'react-email'
import { OrderPaymentTemplate } from '@/common/email/templates/order-payment'

const ORDER_URL = 'http://localhost:3100/order?token=a-token'

describe('OrderPaymentTemplate', () => {
  test.each([
    ['PAID' as const, 'We received your payment of $172 for order #10001.'],
    ['REFUNDED' as const, 'We returned $172 for order #10001.'],
  ])('tells about a %s order with its link', async (event, sentence) => {
    const html = await render(
      createElement(OrderPaymentTemplate, {
        number: 10_001,
        total: 17_200,
        event,
        orderUrl: ORDER_URL,
        shopUrl: 'http://localhost:3100',
      }),
    )

    const text = toPlainText(html, { wordwrap: false })

    expect(text).toContain(sentence)
    expect(text).toContain(`${ORDER_URL}\n`)
  })
})
