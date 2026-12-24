import { createElement } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, toPlainText } from 'react-email'
import { EmailChangeTemplate } from '@/common/email/templates/email-change'

const CONFIRMATION_URL =
  'http://localhost:3100/confirm-email-change?token=a-token'

async function renderText(): Promise<string> {
  const html = await render(
    createElement(EmailChangeTemplate, { confirmationUrl: CONFIRMATION_URL }),
  )

  return toPlainText(html)
}

describe('EmailChangeTemplate', () => {
  test('asks to confirm the new address by the link', async () => {
    const text = await renderText()

    expect(text).toContain('Confirm new email')
    expect(text).toContain(CONFIRMATION_URL)
    expect(text).toContain('after you sign in')
  })

  test('says how long the link lives and what a stranger does', async () => {
    const text = await renderText()

    expect(text).toContain('3 days')
    expect(text).toContain('If this was not you')
  })
})
