import { describe, expect, test } from '@jest/globals'
import { render } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { getIconNames } from '@ui/utils'
import { Icon } from './icon'

describe('Icon', () => {
  test.each(getIconNames())(
    'draws %s and hides it from screen readers',
    (name) => {
      const { container } = render(<Icon name={name} />)

      const icon = container.querySelector('svg')

      expect(icon?.childElementCount).toBeGreaterThan(0)
      expect(icon?.getAttribute('aria-hidden')).toBe('true')
    },
  )

  test('draws the bag of Lucide with a check in it', () => {
    const { container } = render(
      <>
        <Icon name="handbag" />
        <Icon name="handbag-check" />
      </>,
    )

    const [bag, checkedBag] = container.querySelectorAll('svg')

    expect(checkedBag?.innerHTML).toContain(bag?.innerHTML)
    expect(checkedBag?.childElementCount).toBe(3)
  })

  test.each(['heart', 'star'] as const)('fills the %s when asked', (name) => {
    const { container, rerender } = render(<Icon name={name} />)

    const icon = container.querySelector('svg')

    expect(icon?.getAttribute('fill')).toBe('none')

    rerender(<Icon name={name} isFilled />)

    expect(icon?.getAttribute('fill')).toBe('currentColor')
  })

  test('has no accessibility violations', async () => {
    const { container } = render(<Icon name="arrow-right" />)

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
