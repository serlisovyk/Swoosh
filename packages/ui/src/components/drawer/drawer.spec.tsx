import { beforeAll, describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { installDialogStubs } from '@ui/tests/utils/dialog'
import { Drawer } from './drawer'

function renderOpenDrawer() {
  const handleClose = jest.fn()

  render(
    <Drawer aria-label="Menu" isOpen onClose={handleClose}>
      <a href="/catalog">Catalog</a>
    </Drawer>,
  )

  return handleClose
}

describe('Drawer', () => {
  beforeAll(installDialogStubs)

  test('is not shown while it is closed', () => {
    render(
      <Drawer aria-label="Menu" isOpen={false} onClose={jest.fn()}>
        <a href="/catalog">Catalog</a>
      </Drawer>,
    )

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('is a panel named by its label', () => {
    renderOpenDrawer()

    expect(screen.getByRole('dialog', { name: 'Menu' })).toBeDefined()
    expect(screen.getByRole('link', { name: 'Catalog' })).toBeDefined()
  })

  test('closes by the cross', () => {
    const handleClose = renderOpenDrawer()

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(handleClose).toHaveBeenCalledTimes(1)
  })

  test('asks the browser to close it by the backdrop too', () => {
    renderOpenDrawer()

    const drawer = screen.getByRole('dialog')

    expect(drawer.getAttribute('closedby')).toBe('any')
  })

  test('has no accessibility violations', async () => {
    renderOpenDrawer()

    const violations = await findViolations(document.body)

    expect(violations).toEqual([])
  })
})
