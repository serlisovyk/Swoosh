import { describe, expect, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { Accordion } from '.'

const ITEMS = [
  { id: 'shoes', title: 'Shoes', content: <a href="/running">Running</a> },
  { id: 'help', title: 'Help', content: <a href="/delivery">Delivery</a> },
]

function getSection(title: string) {
  const section = screen.getByText(title).closest('details')

  if (!section) {
    throw new Error(`No section ${title}`)
  }

  return section
}

describe('Accordion', () => {
  test('starts with every section closed and its content in the page', () => {
    render(<Accordion items={ITEMS} />)

    expect(getSection('Shoes').open).toBe(false)
    expect(getSection('Help').open).toBe(false)
    expect(screen.getByText('Running')).toBeDefined()
  })

  test('keeps several sections open at once', () => {
    render(<Accordion items={ITEMS} />)

    fireEvent.click(screen.getByText('Shoes'))
    fireEvent.click(screen.getByText('Help'))

    expect(getSection('Shoes').open).toBe(true)
    expect(getSection('Help').open).toBe(true)
  })

  test.each(['plain', 'centered'] as const)(
    'has no accessibility violations as %s',
    async (variant) => {
      const { container } = render(
        <Accordion items={ITEMS} variant={variant} />,
      )

      const violations = await findViolations(container)

      expect(violations).toEqual([])
    },
  )
})
