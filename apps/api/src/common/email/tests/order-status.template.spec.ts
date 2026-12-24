import { createElement } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, toPlainText } from 'react-email'
import { OrderStatusTemplate } from '../templates/order-status'

const PROPS = {
  number: 10_001,
  status: 'canceled',
  orderUrl: 'http://localhost:3100/order?token=a-token',
  shopUrl: 'http://localhost:3100',
}

describe('OrderStatusTemplate', () => {
  test('tells the new status and links to the order', async () => {
    const html = await render(createElement(OrderStatusTemplate, PROPS))

    const text = toPlainText(html, { wordwrap: false })

    expect(text).toContain('Your order #10001 is now canceled.')
    expect(text).toContain(`${PROPS.orderUrl}\n`)
    expect(html).toContain('href="http://localhost:3100"')
  })
})
