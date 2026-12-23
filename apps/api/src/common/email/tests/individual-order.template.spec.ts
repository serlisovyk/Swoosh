import { createElement } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, toPlainText } from 'react-email'
import type { IndividualOrderDetails } from '../email.types'
import { IndividualOrderTemplate } from '../templates/individual-order'

const DETAILS = {
  name: 'Иван',
  phone: '79161234567',
  email: 'ivan@example.com',
  message: 'Ищу Air Max 90, 42 размер',
}

async function renderIndividualOrder(
  details: IndividualOrderDetails,
): Promise<string> {
  return render(createElement(IndividualOrderTemplate, details))
}

describe('IndividualOrderTemplate', () => {
  test('shows who asked and what', async () => {
    const text = toPlainText(await renderIndividualOrder(DETAILS))

    expect(text).toContain('Имя: Иван')
    expect(text).toContain('Телефон: 79161234567')
    expect(text).toContain('Почта: ivan@example.com')
    expect(text).toContain('Ищу Air Max 90, 42 размер')
  })

  test.each([undefined, null])(
    'leaves out the message that is %s',
    async (message) => {
      const html = await renderIndividualOrder({ ...DETAILS, message })

      expect(toPlainText(html)).not.toContain('Сообщение')
    },
  )

  test('keeps the lines of the message', async () => {
    const message = 'Здравствуйте!\n\nНужен 42 размер.\n  Или 43.'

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
