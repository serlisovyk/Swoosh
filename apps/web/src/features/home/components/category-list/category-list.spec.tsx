import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { BOOTS, SNEAKERS } from '@/tests/constants'
import { CategoryList } from './category-list'

describe('CategoryList', () => {
  test('names each category', () => {
    render(<CategoryList categories={[SNEAKERS, BOOTS]} />)

    const items = screen.getAllByRole('listitem')

    expect(items.map((item) => item.textContent)).toEqual(['Sneakers', 'Boots'])
  })

  test('says that there are none', () => {
    render(<CategoryList categories={[]} />)

    expect(screen.getByText('No categories yet.')).toBeTruthy()
  })
})
