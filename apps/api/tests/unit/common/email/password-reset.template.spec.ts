import { createElement } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, toPlainText } from 'react-email'
import { PasswordResetTemplate } from '@/common/email/templates/password-reset'

const RESET_URL = 'http://localhost:3100/reset-password?token=a-token'

async function renderText(): Promise<string> {
  const html = await render(
    createElement(PasswordResetTemplate, { resetUrl: RESET_URL }),
  )

  return toPlainText(html)
}

describe('PasswordResetTemplate', () => {
  test('says what was asked and links to the new password', async () => {
    const text = await renderText()

    expect(text).toContain('new password')
    expect(text).toContain(RESET_URL)
  })

  test('says how long the link lives and what a stranger does', async () => {
    const text = await renderText()

    expect(text).toContain('1 hour')
    expect(text).toContain('If this was not you')
  })
})
