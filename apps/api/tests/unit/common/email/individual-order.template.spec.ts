import { createElement } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, toPlainText } from 'react-email'
import type { IndividualOrderDetails } from '@/common/email/email.types'
import { IndividualOrderTemplate } from '@/common/email/templates/individual-order'

const DETAILS = {
  name: 'Jane',
  phone: '12025550123',
  email: 'jane@example.com',
  message: 'Looking for Air Max 90, size 42',
}

async function renderIndividualOrder(
  details: IndividualOrderDetails,
): Promise<string> {
  return render(createElement(IndividualOrderTemplate, details))
}

describe('IndividualOrderTemplate', () => {
  test('shows who asked and what', async () => {
    const text = toPlainText(await renderIndividualOrder(DETAILS))

    expect(text).toContain('Name: Jane')
    expect(text).toContain('Phone: 12025550123')
    expect(text).toContain('Email: jane@example.com')
    expect(text).toContain('Looking for Air Max 90, size 42')
  })

  test.each([undefined, null])(
    'leaves out the message that is %s',
    async (message) => {
      const html = await renderIndividualOrder({ ...DETAILS, message })

      expect(toPlainText(html)).not.toContain('Message')
    },
  )

  test('keeps the lines of the message', async () => {
    const message = 'Hello!\n\nI need size 42.\n  Or 43.'

    const html = await renderIndividualOrder({ ...DETAILS, message })

    expect(html).toContain('white-space:pre-wrap')
    expect(toPlainText(html)).toContain(message)
  })

  test.each(['name', 'phone', 'email', 'message'])(
    'shows markup in the %s as text',
    async (field) => {
      const markup = '<a href="http://evil.example">x</a>'

      const html = await renderIndividualOrder({ ...DETAILS, [field]: markup })

      expect(html).not.toContain('<a ')
      expect(html).toContain('&lt;a href=')
      expect(toPlainText(html)).toContain(markup)
    },
  )
})
