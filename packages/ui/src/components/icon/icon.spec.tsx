import { describe, expect, test } from '@jest/globals'
import { render } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { Icon } from './icon'

describe('Icon', () => {
  test('is hidden from screen readers', () => {
    const { container } = render(<Icon name="shopping-bag" />)

    const icon = container.querySelector('svg')

    expect(icon?.getAttribute('aria-hidden')).toBe('true')
  })

  test('has no accessibility violations', async () => {
    const { container } = render(<Icon name="arrow-right" />)

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
