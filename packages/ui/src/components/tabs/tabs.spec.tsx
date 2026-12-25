import { beforeEach, describe, expect, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { installScrollStubs } from '@ui/tests/utils/scroll'
import { Tabs } from '.'

const TABS = [
  { id: 'description', label: 'Description', content: 'Light and soft' },
  { id: 'specifications', label: 'Specifications', content: 'Leather' },
  { id: 'reviews', label: 'Reviews', content: 'No reviews yet' },
]

function renderTabs() {
  return render(<Tabs aria-label="Product" tabs={TABS} />)
}

function getTab(name: string) {
  return screen.getByRole('tab', { name })
}

function getSelectedNames() {
  return screen
    .getAllByRole('tab', { selected: true })
    .map((tab) => tab.textContent)
}

beforeEach(() => void installScrollStubs())

describe('Tabs', () => {
  test('opens its first tab', () => {
    renderTabs()

    const panel = screen.getByRole('tabpanel')

    expect(screen.getByRole('tablist', { name: 'Product' })).toBeDefined()
    expect(getSelectedNames()).toEqual(['Description'])
    expect(panel.textContent).toBe('Light and soft')
    expect(panel.getAttribute('aria-labelledby')).toBe(getTab('Description').id)
    expect(getTab('Description').getAttribute('aria-controls')).toBe(panel.id)
  })

  test('keeps the content of every tab in the page', () => {
    renderTabs()

    expect(screen.getByText('Leather').hidden).toBe(true)
  })

  test('opens the tab that is pressed and scrolls to it', () => {
    const scrollIntoView = installScrollStubs()
    renderTabs()

    fireEvent.click(getTab('Specifications'))

    expect(getSelectedNames()).toEqual(['Specifications'])
    expect(screen.getByRole('tabpanel').textContent).toBe('Leather')
    expect(scrollIntoView.mock.contexts).toEqual([getTab('Specifications')])
  })

  test('lets the Tab key reach only the open tab', () => {
    renderTabs()

    const order = screen.getAllByRole('tab').map((tab) => tab.tabIndex)

    expect(order).toEqual([0, -1, -1])
  })

  test.each([
    ['ArrowRight', 'Specifications'],
    ['ArrowLeft', 'Reviews'],
    ['End', 'Reviews'],
  ])('opens and focuses the tab that %s leads to', (key, name) => {
    renderTabs()

    fireEvent.keyDown(getTab('Description'), { key })

    expect(getSelectedNames()).toEqual([name])
    expect(document.activeElement).toBe(getTab(name))
  })

  test('leaves the keys it does not use to the browser', () => {
    renderTabs()

    const isAllowed = fireEvent.keyDown(getTab('Description'), {
      key: 'ArrowDown',
    })

    expect(isAllowed).toBe(true)
    expect(getSelectedNames()).toEqual(['Description'])
  })

  test.each(['altKey', 'ctrlKey', 'metaKey'])(
    'leaves an arrow pressed with %s to the browser',
    (modifier) => {
      renderTabs()

      const isAllowed = fireEvent.keyDown(getTab('Description'), {
        key: 'ArrowLeft',
        [modifier]: true,
      })

      expect(isAllowed).toBe(true)
      expect(getSelectedNames()).toEqual(['Description'])
    },
  )

  test('opens the first tab when the open one is taken away', () => {
    const { rerender } = renderTabs()
    fireEvent.click(getTab('Reviews'))

    rerender(<Tabs aria-label="Product" tabs={TABS.slice(0, 2)} />)

    expect(getSelectedNames()).toEqual(['Description'])
  })

  test.each(['line', 'framed'] as const)(
    'has no accessibility violations as %s',
    async (variant) => {
      const { container } = render(
        <Tabs aria-label="Product" tabs={TABS} variant={variant} />,
      )

      const violations = await findViolations(container)

      expect(violations).toEqual([])
    },
  )
})
