import { beforeEach, describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { mockNextImage, stubResizeObserver } from '@/tests/utils'

await mockNextImage()

const { HeroSlider } = await import('./hero-slider')

describe('HeroSlider', () => {
  beforeEach(stubResizeObserver)

  test('gives every slide its title and its link to the catalog', () => {
    render(<HeroSlider />)

    const titles = screen.getAllByRole('heading', { level: 2 })
    const links = screen.getAllByRole('link')

    expect(titles.map((title) => title.textContent)).toEqual([
      'New arrivals',
      'Made for running',
      'Season sale',
    ])
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/catalog/new',
      '/catalog?category=running',
      '/catalog/sale',
    ])
  })

  test('loads the first picture at once and the others later', () => {
    const { container } = render(<HeroSlider />)

    const pictures = [...container.querySelectorAll('img')]

    expect(pictures.map((picture) => picture.getAttribute('loading'))).toEqual([
      'eager',
      'lazy',
      'lazy',
    ])
    expect(pictures[0]?.getAttribute('fetchpriority')).toBe('high')
  })

  test('hides the decoration from a screen reader', () => {
    const { container } = render(<HeroSlider />)

    const words = [...container.querySelectorAll('[aria-hidden="true"]')]

    expect(words.map((word) => word.textContent)).toContain('SWOOSH')
  })
})
