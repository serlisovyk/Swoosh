import { describe, expect, test } from '@jest/globals'
import { render } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { Skeleton } from './skeleton'

describe('Skeleton', () => {
  test('is hidden from screen readers and takes its class from outside', () => {
    const { container } = render(<Skeleton className="title" />)

    const skeleton = container.querySelector('span')

    expect(skeleton?.getAttribute('aria-hidden')).toBe('true')
    expect([...(skeleton?.classList ?? [])]).toEqual(['skeleton', 'title'])
  })

  test('has no accessibility violations', async () => {
    const { container } = render(<Skeleton className="title" />)

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
