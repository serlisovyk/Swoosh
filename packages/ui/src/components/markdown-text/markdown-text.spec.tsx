import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import type { MarkdownTextProps } from '@ui/types'
import { MarkdownText } from './markdown-text'

const renderLink: MarkdownTextProps['renderLink'] = ({ href, children }) => (
  <a href={href} data-given="">
    {children}
  </a>
)

function renderText(text: string) {
  const renderPicture = jest.fn<MarkdownTextProps['renderPicture']>((address) =>
    address === 'sole' ? <img src="/sole.webp" alt="A sole" /> : undefined,
  )

  const view = render(
    <MarkdownText
      text={text}
      renderLink={renderLink}
      renderPicture={renderPicture}
    />,
  )

  return { ...view, renderPicture }
}

function getHeadings() {
  return screen.getAllByRole('heading').map((heading) => heading.tagName)
}

describe('MarkdownText', () => {
  test.each([
    ['# Pros\n\n## Comfort\n\n# Cons', ['H2', 'H3', 'H2']],
    ['## Pros\n\n### Comfort', ['H2', 'H3']],
    ['#### Pros\n\n> ##### Comfort', ['H2', 'H3']],
    ['# Pros\n\n###### Comfort', ['H2', 'H6']],
  ])('begins the headings of %j at level 2', (text, tags) => {
    renderText(text)

    expect(getHeadings()).toEqual(tags)
  })

  test('draws a link the way it is given', () => {
    renderText('[*The* shop](/catalog)')

    const link = screen.getByRole('link', { name: 'The shop' })

    expect(link.getAttribute('href')).toBe('/catalog')
    expect(link.hasAttribute('data-given')).toBe(true)
  })

  test('frames the picture it is given for an address', () => {
    const { container, renderPicture } = renderText('![My words](sole)')

    const image = screen.getByRole('img', { name: 'A sole' })

    expect(renderPicture).toHaveBeenCalledWith('sole')
    expect(image.parentElement?.className).toBe('picture')
    expect(container.querySelectorAll('.picture')).toHaveLength(1)
  })

  test('leaves no frame where there is no picture', () => {
    const { container } = renderText('![A picture](lost)')

    expect(screen.queryByRole('img')).toBeNull()
    expect(container.querySelector('.picture')).toBeNull()
  })

  test('shows a tag of HTML as text', () => {
    const { container } = renderText('<script>alert(1)</script>')

    expect(container.querySelector('script')).toBeNull()
    expect(container.textContent).toBe('<script>alert(1)</script>')
  })

  test('drops an address that would run code', () => {
    const { container, renderPicture } = renderText(
      '[Open](javascript:alert(1)) ![Picture](javascript:alert(1))',
    )

    expect(screen.getByText('Open').tagName).toBe('SPAN')
    expect(renderPicture).not.toHaveBeenCalled()
    expect(container.innerHTML).not.toContain('javascript:')
    expect(container.textContent).toContain('Open')
  })

  test('has no accessibility violations', async () => {
    const { container } = renderText(
      '## Care\n\n- [The shop](/catalog)\n\n![My words](sole)',
    )

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
