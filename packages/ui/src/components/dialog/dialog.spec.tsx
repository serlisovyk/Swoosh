import { beforeAll, describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { installDialogStubs } from '@ui/tests/utils/dialog'
import { Dialog } from './dialog'

function renderOpenDialog() {
  const handleClose = jest.fn()

  render(
    <Dialog title="Size guide" isOpen onClose={handleClose}>
      <p>Measure your foot</p>
    </Dialog>,
  )

  return handleClose
}

describe('Dialog', () => {
  beforeAll(installDialogStubs)

  test('is not shown while it is closed', () => {
    render(
      <Dialog title="Size guide" isOpen={false} onClose={jest.fn()}>
        <p>Measure your foot</p>
      </Dialog>,
    )

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('is a window named by its title', () => {
    renderOpenDialog()

    expect(screen.getByRole('dialog', { name: 'Size guide' })).toBeDefined()
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(
      'Size guide',
    )
  })

  test('closes when isOpen turns false, without calling onClose', () => {
    const handleClose = jest.fn()
    const { rerender } = render(
      <Dialog title="Size guide" isOpen onClose={handleClose}>
        <p>Measure your foot</p>
      </Dialog>,
    )

    rerender(
      <Dialog title="Size guide" isOpen={false} onClose={handleClose}>
        <p>Measure your foot</p>
      </Dialog>,
    )

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(handleClose).not.toHaveBeenCalled()
  })

  test('closes by the cross', () => {
    const handleClose = renderOpenDialog()

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(handleClose).toHaveBeenCalledTimes(1)
  })

  test('reports when the browser closes it, as it does on Esc', () => {
    const handleClose = renderOpenDialog()

    screen.getByRole<HTMLDialogElement>('dialog').close()

    expect(handleClose).toHaveBeenCalledTimes(1)
  })

  test('asks the browser to close it by the backdrop too', () => {
    renderOpenDialog()

    const dialog = screen.getByRole('dialog')

    expect(dialog.getAttribute('closedby')).toBe('any')
  })

  test('stays open when a window inside it closes', () => {
    const handleClose = jest.fn()

    render(
      <Dialog title="Size guide" isOpen onClose={handleClose}>
        <Dialog title="How to measure" isOpen onClose={jest.fn()}>
          <p>Measure your foot</p>
        </Dialog>
      </Dialog>,
    )

    screen
      .getByRole<HTMLDialogElement>('dialog', { name: 'How to measure' })
      .close()

    expect(handleClose).not.toHaveBeenCalled()
  })

  test.each([
    [false, ['dialog']],
    [true, ['dialog', 'wide']],
  ])('takes its classes when isWide is %s', (isWide, classNames) => {
    render(
      <Dialog title="Size guide" isWide={isWide} isOpen onClose={jest.fn()}>
        <p>Measure your foot</p>
      </Dialog>,
    )

    const dialog = screen.getByRole('dialog')

    expect([...dialog.classList]).toEqual(classNames)
  })

  test('has no accessibility violations', async () => {
    renderOpenDialog()

    const violations = await findViolations(document.body)

    expect(violations).toEqual([])
  })
})
