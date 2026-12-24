import { describe, expect, test } from '@jest/globals'
import { render } from '@testing-library/react'
import { findViolations } from './accessibility.utils'

describe('findViolations', () => {
  test('reports a button without a name', async () => {
    document.body.innerHTML = '<button type="button"></button>'

    const violations = await findViolations(document.body)

    expect(violations).toEqual([
      'button-name: Buttons must have discernible text',
    ])
  })

  test('reports nothing for a button with a name', async () => {
    const { container } = render(<button type="button">Learn more</button>)

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
