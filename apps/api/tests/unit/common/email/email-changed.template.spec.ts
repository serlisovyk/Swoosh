import { createElement } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, toPlainText } from 'react-email'
import { EmailChangedTemplate } from '@/common/email/templates/email-changed'

const SHOP_URL = 'http://localhost:3100'

async function renderText(): Promise<string> {
  const html = await render(
    createElement(EmailChangedTemplate, { shopUrl: SHOP_URL }),
  )

  return toPlainText(html)
}

describe('EmailChangedTemplate', () => {
  test('says what happened and what to do if it was not you', async () => {
    const text = await renderText()

    expect(text).toContain('was changed')
    expect(text).toContain('If this was not you')
    expect(text).toContain('contact form')
    expect(text).toContain(SHOP_URL)
  })
})
