import { describe, expect, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { mockNextImage } from '@/tests/utils'

await mockNextImage()

const { ColorScene } = await import('./color-scene')

describe('ColorScene', () => {
  test('offers three colors, one of them chosen', () => {
    render(<ColorScene />)

    const colors = screen.getAllByRole<HTMLInputElement>('radio')

    expect(screen.getByRole('group', { name: 'Color' })).toBeTruthy()
    expect(colors.map((color) => color.getAttribute('aria-label'))).toEqual([
      'Blue',
      'Pink',
      'Black',
    ])
    expect(colors.map((color) => color.checked)).toEqual([true, false, false])

    fireEvent.click(screen.getByRole('radio', { name: 'Black' }))

    expect(colors.map((color) => color.checked)).toEqual([false, false, true])
  })

  test('leads to the new pairs', () => {
    render(<ColorScene />)

    const link = screen.getByRole('link', { name: 'Shop new in' })

    expect(link.getAttribute('href')).toBe('/catalog/new')
  })

  test('has a picture of every color and loads the shown one first', () => {
    const { container } = render(<ColorScene />)

    const pictures = [...container.querySelectorAll('img')]

    expect(pictures.map((picture) => picture.dataset.color)).toEqual([
      'blue',
      'pink',
      'black',
    ])
    expect(
      pictures.map((picture) => picture.getAttribute('fetchpriority')),
    ).toEqual(['high', 'low', 'low'])
    expect(pictures[0]?.getAttribute('loading')).toBe('eager')
    expect(screen.queryByRole('img')).toBeNull()
  })
})
