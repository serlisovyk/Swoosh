import { describe, expect, test } from '@jest/globals'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { RUNNER_PRODUCT } from '@/tests/constants'
import { mockNextImage } from '@/tests/utils'

await mockNextImage()

const { ProductGallery } = await import('./product-gallery')

const { photos } = RUNNER_PRODUCT

function getSmallPhoto(name: string) {
  const list = screen.getByRole('list', { name: 'Photos' })

  return within(list).getByRole('button', { name })
}

function getLargePhoto() {
  const [image] = screen.getAllByRole('img')

  return image
}

describe('ProductGallery', () => {
  test('shows the first photo large, loaded at once', () => {
    render(<ProductGallery photos={photos} />)

    const image = getLargePhoto()
    const first = getSmallPhoto('A black runner from the side')

    expect(image?.getAttribute('alt')).toBe('A black runner from the side')
    expect(image?.getAttribute('loading')).toBe('eager')
    expect(first.getAttribute('aria-pressed')).toBe('true')
  })

  test('shows the chosen photo large', () => {
    render(<ProductGallery photos={photos} />)

    const second = getSmallPhoto('A black runner from above')

    fireEvent.click(second)

    const first = getSmallPhoto('A black runner from the side')

    expect(getLargePhoto()?.getAttribute('alt')).toBe(
      'A black runner from above',
    )
    expect(second.getAttribute('aria-pressed')).toBe('true')
    expect(first.getAttribute('aria-pressed')).toBe('false')
  })

  test('has no small photos with one photo', () => {
    render(<ProductGallery photos={photos.slice(0, 1)} />)

    expect(screen.getAllByRole('img')).toHaveLength(1)
    expect(screen.queryByRole('button')).toBeNull()
  })

  test('says that there is no photo', () => {
    render(<ProductGallery photos={[]} />)

    expect(screen.getByText('No photo')).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
  })
})
