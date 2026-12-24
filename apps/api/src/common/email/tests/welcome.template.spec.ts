import { createElement } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, toPlainText } from 'react-email'
import type { WelcomeTemplateProps } from '../email.types'
import { WelcomeTemplate } from '../templates/welcome'

const PROPS = {
  name: 'Олена',
  shopUrl: 'http://localhost:3100',
  confirmationUrl: 'http://localhost:3100/confirm-email?token=a-token',
}

async function renderWelcome(props: WelcomeTemplateProps): Promise<string> {
  return render(createElement(WelcomeTemplate, props))
}

describe('WelcomeTemplate', () => {
  test('greets by name and links to the shop', async () => {
    const html = await renderWelcome(PROPS)

    expect(html).toContain('Здравствуйте, Олена!')
    expect(html).toContain('href="http://localhost:3100"')
  })

  test('asks to confirm the email by a link for 3 days', async () => {
    const html = await renderWelcome(PROPS)

    const text = toPlainText(html)

    expect(html).toContain(`href="${PROPS.confirmationUrl}"`)
    expect(text).toContain('Подтвердить почту')
    expect(text).toContain(PROPS.confirmationUrl)
    expect(text).toContain('3 дня')
    expect(text).toContain('после входа в аккаунт')
    expect(text).toContain('Если вы не регистрировались')
  })

  test('keeps the name, the shop and the link in the text version', async () => {
    const html = await renderWelcome(PROPS)

    const text = toPlainText(html)

    expect(text).toContain('SWOOSH STORE')
    expect(text).toContain('Здравствуйте, Олена!')
    expect(text).toContain('http://localhost:3100')
  })

  test('greets a customer without a name', async () => {
    const html = await renderWelcome({ ...PROPS, name: null })

    expect(html).toContain('Здравствуйте!')
  })

  test('says that the whole letter is in Russian', async () => {
    const html = await renderWelcome(PROPS)

    expect(html).not.toContain('lang="en"')
  })

  test('escapes a name with a script', async () => {
    const name = '<script>alert(1)</script>'

    const html = await renderWelcome({ ...PROPS, name })

    expect(html).not.toContain('<script>alert')
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
  })
})
