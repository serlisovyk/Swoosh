import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { Rating } from './rating'

function hasText(text: string) {
  return (_: string, element: Element | null) =>
    element?.classList.contains('name') === true && element.textContent === text
}

function getShares(container: HTMLElement) {
  return [...container.querySelectorAll<HTMLElement>('.share')].map(
    (share) => share.style.width,
  )
}

describe('Rating', () => {
  test.each([
    [4.3, 'Rated 4.3 out of 5'],
    [4, 'Rated 4 out of 5'],
    [3.96, 'Rated 4 out of 5'],
    [-1, 'Rated 0 out of 5'],
    [7, 'Rated 5 out of 5'],
  ])('names %p', (value, name) => {
    render(<Rating value={value} />)

    expect(screen.getByText(hasText(name))).toBeDefined()
  })

  test('fills each star by its own share', () => {
    const { container } = render(<Rating value={3.3} />)

    expect(getShares(container)).toEqual(['100%', '100%', '100%', '30%', '0%'])
  })

  test('has no accessibility violations', async () => {
    const { container } = render(<Rating value={4.3} />)

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
