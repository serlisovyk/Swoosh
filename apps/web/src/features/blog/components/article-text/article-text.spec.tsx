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

function getHeadings() {
  return screen.getAllByRole('heading').map((heading) => heading.tagName)
}

describe('ArticleText', () => {
  test.each([
    ['# Pros\n\n## Comfort\n\n# Cons', ['H2', 'H3', 'H2']],
    ['## Pros\n\n### Comfort', ['H2', 'H3']],
    ['#### Pros\n\n> ##### Comfort', ['H2', 'H3']],
  ])('begins the headings of %j at level 2', (text, tags) => {
    renderText(text)

    expect(getHeadings()).toEqual(tags)
  })

  test('shows the photo that a picture names by its file', () => {
    renderText('![My words](sole)')

    const image = screen.getByRole('img', { name: 'The tread of a sole' })

    expect(image.getAttribute('srcset')).toContain('sole-1920.webp')
  })

  test.each(['lost', 'pending', 'https://example.com/a.png'])(
    'shows nothing for the picture %s',
    (address) => {
      renderText(`![A picture](${address})`)

      expect(screen.queryByRole('img')).toBeNull()
    },
  )

  test('shows a tag of HTML as text', () => {
    const { container } = renderText('<script>alert(1)</script>')

    expect(container.querySelector('script')).toBeNull()
    expect(container.textContent).toBe('<script>alert(1)</script>')
  })

  test('drops an address that would run code', () => {
    const { container } = renderText(
      '[Open](javascript:alert(1)) ![Picture](javascript:alert(1))',
    )

    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.queryByRole('img')).toBeNull()
    expect(container.innerHTML).not.toContain('javascript:')
    expect(container.textContent).toContain('Open')
  })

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
