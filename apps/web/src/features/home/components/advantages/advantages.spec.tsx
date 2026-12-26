import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { Advantages } from './advantages'

describe('Advantages', () => {
  test('names the three advantages of the shop', () => {
    render(<Advantages />)

    const titles = screen.getAllByRole('heading', { level: 2 })

    expect(titles.map((title) => title.textContent)).toEqual([
      'Original pairs only',
      'Delivery or pickup',
      'Pay your way',
    ])
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
  })
})
