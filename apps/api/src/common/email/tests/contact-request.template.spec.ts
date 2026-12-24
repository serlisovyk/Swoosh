import { createElement } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, toPlainText } from 'react-email'
import type { ContactRequestDetails } from '../email.types'
import { ContactRequestTemplate } from '../templates/contact-request'

const DETAILS = {
  name: 'Иван',
  email: 'ivan@example.com',
  message: 'Когда будет 42 размер?',
}

async function renderContactRequest(
  details: ContactRequestDetails,
): Promise<string> {
  return render(createElement(ContactRequestTemplate, details))
}

describe('ContactRequestTemplate', () => {
  test('shows who asked and what', async () => {
    const text = toPlainText(await renderContactRequest(DETAILS))

    expect(text).toContain('Name: Иван')
    expect(text).toContain('Email: ivan@example.com')
    expect(text).toContain('Когда будет 42 размер?')
  })

  test('keeps the lines of the message', async () => {
    const message = 'Здравствуйте!\n\nЕсть ли 42 размер?\n  И 43?'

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
