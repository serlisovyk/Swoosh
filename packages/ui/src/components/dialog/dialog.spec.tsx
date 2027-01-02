import { Activity } from 'react'
import { beforeAll, describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { installDialogStubs } from '@ui/tests/utils/dialog'
import { installPopoverStubs } from '@ui/tests/utils/popover'
import { Select } from '../select'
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

function renderGuardedDialog() {
  const handleRequest = jest.fn()

  render(
    <Dialog
      title="Review"
      isOpen
      onClose={jest.fn()}
      onCloseRequest={handleRequest}
    >
      <label>
        Photo
        <input type="file" />
      </label>
    </Dialog>,
  )

  return handleRequest
}

describe('Dialog', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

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

  test('closes with a page that is hidden, and tells about it', () => {
    const handleClose = jest.fn()
    const dialog = (
      <Dialog title="Size guide" isOpen onClose={handleClose}>
        <p>Measure your foot</p>
      </Dialog>
    )
    const { rerender } = render(<Activity mode="visible">{dialog}</Activity>)

    rerender(<Activity mode="hidden">{dialog}</Activity>)

    const element = screen.getByRole<HTMLDialogElement>('dialog', {
      hidden: true,
    })

    expect(element.open).toBe(false)
    expect(handleClose).toHaveBeenCalledTimes(1)
  })

  test('stays open when the browser reports an earlier closing', () => {
    const handleClose = renderOpenDialog()

    fireEvent(screen.getByRole('dialog'), new Event('close'))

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

  test('only reports the cross when it is asked to close by request', () => {
    const handleRequest = renderGuardedDialog()

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(handleRequest).toHaveBeenCalledTimes(1)
  })

  test('only reports Escape when it is asked to close by request', () => {
    const handleRequest = renderGuardedDialog()

    const isDefault = fireEvent.keyDown(screen.getByRole('dialog'), {
      key: 'Escape',
    })

    expect(isDefault).toBe(false)
    expect(handleRequest).toHaveBeenCalledTimes(1)
  })

  test('leaves Escape to what handled it inside', () => {
    const handleRequest = jest.fn()

    render(
      <Dialog
        title="Review"
        isOpen
        onClose={jest.fn()}
        onCloseRequest={handleRequest}
      >
        <Select label="Size" options={[{ value: '42', label: '42' }]} />
      </Dialog>,
    )

    const size = screen.getByRole('combobox', { name: 'Size' })

    fireEvent.click(size)
    fireEvent.keyDown(size, { key: 'Escape' })

    expect(handleRequest).not.toHaveBeenCalled()
  })

  test('leaves Escape to a window inside it', () => {
    const handleRequest = jest.fn()

    render(
      <Dialog
        title="Review"
        isOpen
        onClose={jest.fn()}
        onCloseRequest={handleRequest}
      >
        <Dialog title="Rules" isOpen onClose={jest.fn()}>
          <p>Be kind</p>
        </Dialog>
      </Dialog>,
    )

    fireEvent.keyDown(screen.getByRole('dialog', { name: 'Rules' }), {
      key: 'Escape',
    })

    expect(handleRequest).not.toHaveBeenCalled()
  })

  test('only reports the backdrop when it is asked to close by request', () => {
    const handleRequest = renderGuardedDialog()
    const cancel = new Event('cancel', { cancelable: true })

    fireEvent(screen.getByRole('dialog'), cancel)

    expect(cancel.defaultPrevented).toBe(true)
    expect(handleRequest).toHaveBeenCalledTimes(1)
  })

  test('takes a file picker closed inside it for no request to close', () => {
    const handleRequest = renderGuardedDialog()
    const picker = screen.getByLabelText('Photo')

    fireEvent(picker, new Event('cancel', { bubbles: true }))

    expect(handleRequest).not.toHaveBeenCalled()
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

  test('takes the whole screen of a phone when it is asked to', () => {
    render(
      <Dialog title="Search" isFullScreenOnPhone isOpen onClose={jest.fn()}>
        <p>Type a name</p>
      </Dialog>,
    )

    const dialog = screen.getByRole('dialog')

    expect([...dialog.classList]).toEqual(['dialog', 'fullScreenOnPhone'])
  })

  test('puts the focus where its content asks', () => {
    render(
      <Dialog title="Search" isOpen onClose={jest.fn()}>
        <input aria-label="Name" data-autofocus />
      </Dialog>,
    )

    const field = screen.getByRole('textbox', { name: 'Name' })

    expect(document.activeElement).toBe(field)
  })

  test('has no accessibility violations', async () => {
    renderOpenDialog()

    const violations = await findViolations(document.body)

    expect(violations).toEqual([])
  })
})
