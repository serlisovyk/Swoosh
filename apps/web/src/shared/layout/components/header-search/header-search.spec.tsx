import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { mockPathname } from '@/tests/utils'

mockPathname()

const { HeaderSearch } = await import('./header-search')

const togglePopover = jest.fn<(force?: boolean) => boolean>()

HTMLElement.prototype.togglePopover = togglePopover

function getPanel() {
  const button = screen.getByRole('button', { name: 'Open search' })

  const panel = document.getElementById(
    button.getAttribute('popovertarget') ?? '',
  )

  if (!panel) throw new Error('No panel')

  return panel
}

function getField() {
  return screen.getByRole('searchbox', { name: 'Search the catalog' })
}

function toggle(panel: HTMLElement, newState: string) {
  const event = Object.assign(new Event('toggle'), { newState })

  fireEvent(panel, event)
}

describe('HeaderSearch', () => {
  beforeEach(() => void togglePopover.mockClear())

  test('opens a field over the header by its button', () => {
    render(<HeaderSearch className={undefined} />)

    const panel = getPanel()

    expect(panel.getAttribute('popover')).toBe('auto')
    expect(panel.contains(getField())).toBe(true)
  })

  test('puts the cursor into the field that opens', () => {
    render(<HeaderSearch className={undefined} />)

    toggle(getPanel(), 'open')

    expect(document.activeElement).toBe(getField())
  })

  test('leaves the focus when the field closes', () => {
    render(<HeaderSearch className={undefined} />)

    toggle(getPanel(), 'closed')

    expect(document.activeElement).toBe(document.body)
  })

  test('closes the field when the focus leaves it', () => {
    render(<HeaderSearch className={undefined} />)

    const button = screen.getByRole('button', { name: 'Open search' })

    fireEvent.blur(getField(), { relatedTarget: button })

    expect(togglePopover).toHaveBeenCalledWith(false)
  })

  test('closes the field when the search is sent', () => {
    render(<HeaderSearch className={undefined} />)

    fireEvent.submit(getField())

    expect(togglePopover).toHaveBeenCalledWith(false)
  })
})
