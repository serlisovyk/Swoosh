import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { mockNextImage } from '@/tests/utils'

await mockNextImage()

const { CategoryBanners } = await import('./category-banners')

describe('CategoryBanners', () => {
  test('leads to each category under its title', () => {
    render(<CategoryBanners />)

    const links = screen.getAllByRole('link')

    expect(
      links.map((link) => [link.textContent, link.getAttribute('href')]),
    ).toEqual([
      ['High-tops that hold the ankle', '/catalog?category=high-tops'],
      ['Running pairs for every distance', '/catalog?category=running'],
    ])
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2)
    expect(screen.queryByRole('img')).toBeNull()
  })
})
