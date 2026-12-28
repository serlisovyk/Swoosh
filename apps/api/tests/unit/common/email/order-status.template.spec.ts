import { createElement } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, toPlainText } from 'react-email'
import { OrderStatusTemplate } from '@/common/email/templates/order-status'

const PROPS = {
  number: 10_001,
  status: 'canceled',
  isPaymentOverdue: false,
  reason: null,
  shop: undefined,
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
    expect(text).not.toContain('We did not receive the payment')
    expect(text).not.toContain('Reason')
    expect(text).not.toContain('Store:')
  })

  test('says where and when a sent pickup order waits', async () => {
    const shop = {
      name: 'Swoosh Central',
      address: '12 Central Street',
      openingHours: 'Daily from 10 AM to 10 PM',
    }

    const html = await render(
      createElement(OrderStatusTemplate, { ...PROPS, shop }),
    )

    const text = toPlainText(html, { wordwrap: false })

    expect(text).toContain('Store: Swoosh Central, 12 Central Street')
    expect(text).toContain('Daily from 10 AM to 10 PM')
  })

  test('gives the reason as it was typed, without running its markup', async () => {
    const reason = 'The <b>white</b> pair has run out.\nSorry & thanks.'

    const html = await render(
      createElement(OrderStatusTemplate, { ...PROPS, reason }),
    )

    expect(toPlainText(html, { wordwrap: false })).toContain(
      `Reason: ${reason}`,
    )
    expect(html).toContain('&lt;b&gt;white&lt;/b&gt;')
    expect(html).not.toContain('<b>')
  })

  test('says why the shop canceled an order that was not paid', async () => {
    const props = { ...PROPS, isPaymentOverdue: true }

    const html = await render(createElement(OrderStatusTemplate, props))

    expect(toPlainText(html, { wordwrap: false })).toContain(
      'We did not receive the payment within 2 hours.',
    )
  })
})
