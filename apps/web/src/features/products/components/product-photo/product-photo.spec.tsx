import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { RUNNER } from '@/tests/constants'
import { mockNextImage } from '@/tests/utils'

await mockNextImage()

const { ProductPhoto } = await import('./product-photo')

describe('ProductPhoto', () => {
  test('offers the ready copies of the API as they are', () => {
    render(<ProductPhoto photos={RUNNER.photos} />)

    const image = screen.getByRole('img', {
      name: 'A black runner from the side',
    })

    const sources = image.getAttribute('srcset')

    expect(sources).toContain('http://localhost:8334/runner-360.webp')
    expect(sources).not.toContain('/_next/image')
  })

  test('tells the browser the width of its place', () => {
    render(<ProductPhoto photos={RUNNER.photos} sizes="100vw" />)

    expect(screen.getByRole('img').getAttribute('sizes')).toBe('100vw')
  })

  test.each([
    [true, 'eager', 'high'],
    [false, 'lazy', 'auto'],
  ])('asks early for an eager photo: %s', (isEager, loading, priority) => {
    render(<ProductPhoto photos={RUNNER.photos} isEager={isEager} />)

    const image = screen.getByRole('img')

    expect(image.getAttribute('loading')).toBe(loading)
    expect(image.getAttribute('fetchpriority')).toBe(priority)
  })

  test('takes the first photo that has copies', () => {
    const pending = RUNNER.photos.map((photo) => ({
      ...photo,
      alt: 'Pending',
      sizes: [],
    }))

    render(<ProductPhoto photos={[...pending, ...RUNNER.photos]} />)

    expect(screen.getByRole('img').getAttribute('alt')).toBe(
      'A black runner from the side',
    )
  })

  test('says that there is no photo', () => {
    render(<ProductPhoto photos={[]} />)

    expect(screen.getByText('No photo')).toBeTruthy()
    expect(screen.queryByRole('img')).toBeNull()
  })
})
