import { createElement } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, toPlainText } from 'react-email'
import type { ContactRequestDetails } from '@/common/email/email.types'
import { ContactRequestTemplate } from '@/common/email/templates/contact-request'

const DETAILS = {
  name: 'Jane',
  email: 'jane@example.com',
  message: 'When will size 42 be back?',
}

async function renderContactRequest(
  details: ContactRequestDetails,
): Promise<string> {
  return render(createElement(ContactRequestTemplate, details))
}

describe('ContactRequestTemplate', () => {
  test('shows who asked and what', async () => {
    const text = toPlainText(await renderContactRequest(DETAILS))

    expect(text).toContain('Name: Jane')
    expect(text).toContain('Email: jane@example.com')
    expect(text).toContain('When will size 42 be back?')
  })

  test('keeps the lines of the message', async () => {
    const message = 'Hello!\n\nDo you have size 42?\n  And 43?'

    const html = await renderContactRequest({ ...DETAILS, message })

    expect(html).toContain('white-space:pre-wrap')
    expect(toPlainText(html)).toContain(message)
  })

  test.each(['name', 'email', 'message'])(
    'shows markup in the %s as text',
    async (field) => {
      const markup = '<a href="http://evil.example">x</a>'

      const html = await renderContactRequest({ ...DETAILS, [field]: markup })

      expect(html).not.toContain('<a ')
      expect(html).toContain('&lt;a href=')
      expect(toPlainText(html)).toContain(markup)
    },
  )
})
