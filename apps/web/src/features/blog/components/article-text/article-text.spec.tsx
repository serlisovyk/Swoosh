import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { mockNextImage } from '@/tests/utils'
import type { ArticleTextProps } from '../../types'

await mockNextImage()

const { ArticleText } = await import('./article-text')

const SOLE: ArticleTextProps['photos'][number] = {
  __typename: 'ArticlePhoto',
  fileId: 'sole',
  alt: 'The tread of a sole',
  sizes: [
    {
      __typename: 'PhotoSize',
      url: 'http://localhost:8334/sole-1920.webp',
      width: 1920,
    },
  ],
}

const PENDING = { ...SOLE, fileId: 'pending', sizes: [] }

function renderText(text: string) {
  return render(<ArticleText text={text} photos={[SOLE, PENDING]} />)
}

describe('ArticleText', () => {
  test('shows the photo that a picture names by its file', () => {
    renderText('![My words](sole)')

    const image = screen.getByRole('img', { name: 'The tread of a sole' })

    expect(image.getAttribute('srcset')).toContain('sole-1920.webp')
  })

  test.each(['lost', 'pending', 'https://example.com/a.png'])(
    'shows nothing, not even a frame, for the picture %s',
    (address) => {
      const { container } = renderText(`![A picture](${address})`)

      expect(screen.queryByRole('img')).toBeNull()
      expect(container.querySelector('span')).toBeNull()
    },
  )

  test('opens a link to another site in a new tab', () => {
    renderText('[Guide](https://example.com/guide) [Shop](/catalog)')

    const guide = screen.getByRole('link', { name: 'Guide' })
    const shop = screen.getByRole('link', { name: 'Shop' })

    expect(guide.getAttribute('target')).toBe('_blank')
    expect(guide.getAttribute('rel')).toBe('noreferrer')
    expect(shop.getAttribute('href')).toBe('/catalog')
    expect(shop.getAttribute('target')).toBeNull()
  })
})
