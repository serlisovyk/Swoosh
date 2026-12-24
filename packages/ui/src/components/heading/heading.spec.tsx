import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { Heading } from './heading'

describe('Heading', () => {
  test.each([1, 2, 3] as const)('is a heading of level %d', (level) => {
    render(<Heading level={level}>Delivery</Heading>)

    const heading = screen.getByRole('heading', { level })

    expect(heading.textContent).toBe('Delivery')
    expect([...heading.classList]).toEqual(['heading', `h${level}`])
  })

  test('takes the uppercase look and a class from outside', () => {
    render(
      <Heading level={1} isUppercase className="title">
        Delivery
      </Heading>,
    )

    const heading = screen.getByRole('heading')

    expect([...heading.classList]).toEqual([
      'heading',
      'h1',
      'uppercase',
      'title',
    ])
  })

  test('has no accessibility violations', async () => {
    const { container } = render(<Heading level={1}>Delivery</Heading>)

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
