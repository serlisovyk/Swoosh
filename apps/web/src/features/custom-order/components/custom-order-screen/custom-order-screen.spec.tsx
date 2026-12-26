import { describe, expect, jest, test } from '@jest/globals'
import { render, screen, within } from '@testing-library/react'

jest.unstable_mockModule('../custom-order-panel', () => ({
  CustomOrderPanel: () => null,
}))

const { CustomOrderScreen } = await import('./custom-order-screen')

describe('CustomOrderScreen', () => {
  test('is headed by its title and leads back home', () => {
    render(<CustomOrderScreen />)

    const title = screen.getByRole('heading', { level: 1 })
    const breadcrumbs = screen.getByRole('navigation', { name: 'Breadcrumbs' })
    const home = within(breadcrumbs).getByRole('link', { name: 'Swoosh Store' })

    expect(title.textContent).toBe('Custom order')
    expect(home.getAttribute('href')).toBe('/')
  })

  test('lists the five conditions of an order in their order', () => {
    render(<CustomOrderScreen />)

    const heading = screen.getByRole('heading', {
      level: 2,
      name: 'How it works:',
    })

    const list = heading.parentElement?.querySelector('ol')
    const conditions = [...(list?.children ?? [])]

    expect(conditions.map((item) => item.textContent.split(':')[0])).toEqual([
      'Choice of the model',
      'Prepayment',
      'Waiting time',
      'Arrival notice',
      'Delivery',
    ])
  })
})
