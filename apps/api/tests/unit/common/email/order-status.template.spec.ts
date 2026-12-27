import { createElement } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, toPlainText } from 'react-email'
import { OrderStatusTemplate } from '@/common/email/templates/order-status'

const PROPS = {
  number: 10_001,
  status: 'canceled',
  isPaymentOverdue: false,
  reason: null,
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
