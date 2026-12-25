import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { installDialogStubs } from '@ui/tests/utils/dialog'
import { installPopoverStubs } from '@ui/tests/utils/popover'
import { dismissToast, getToasts, toast } from '@ui/utils'
import { Toaster } from './toaster'

function getMessages() {
  const region = screen.queryByRole('region', { name: 'Notifications' })

  if (!region) return []

  return within(region)
    .getAllByRole('listitem')
    .map((item) => item.textContent)
}

function getCross(text: string) {
  const region = screen.getByRole('region', { name: 'Notifications' })
  const item = within(region).getByText(text).closest('li')

  return within(item ?? region).getByRole('button', { name: 'Close' })
}

function wait(milliseconds: number) {
  act(() => jest.advanceTimersByTime(milliseconds))
}

function hideDocument(isHidden: boolean) {
  Object.defineProperty(document, 'hidden', {
    configurable: true,
    value: isHidden,
  })

  act(() => {
    document.dispatchEvent(new Event('visibilitychange'))
  })
}

async function openDialog(dialog: HTMLElement, isOpen: boolean) {
  await act(async () => {
    dialog.toggleAttribute('open', isOpen)
  })
}

describe('Toaster', () => {
  beforeAll(() => {
    installDialogStubs()
    installPopoverStubs()
  })

  beforeEach(() => void jest.useFakeTimers())

  afterEach(() => {
    cleanup()
    getToasts().forEach(({ id }) => dismissToast(id))
    jest.useRealTimers()
  })

  test('shows the messages of both types, the newest last', () => {
    render(<Toaster />)

    act(() => {
      toast.success('Added to cart')
      toast.error('Could not save the changes')
    })

    expect(getMessages()).toEqual([
      'Added to cart',
      'Could not save the changes',
    ])
  })

  test('shows a message sent before it was mounted', () => {
    toast.success('Added to cart')

    render(<Toaster />)

    expect(getMessages()).toEqual(['Added to cart'])
  })

  test('removes a success after 5 seconds and keeps an error', () => {
    render(<Toaster />)

    act(() => {
      toast.success('Added to cart')
      toast.error('Could not save the changes')
    })

    wait(4999)

    expect(getMessages()).toHaveLength(2)

    wait(1)

    expect(getMessages()).toEqual(['Could not save the changes'])
  })

  test.each([
    ['the pointer', fireEvent.pointerEnter, fireEvent.pointerLeave],
    ['the focus', fireEvent.focus, fireEvent.blur],
  ])(
    'holds a message under %s and then gives it 5 seconds',
    (_, hold, leave) => {
      render(<Toaster />)
      act(() => toast.success('Added to cart'))
      wait(3000)

      hold(getCross('Added to cart'))
      wait(60000)

      expect(getMessages()).toHaveLength(1)

      leave(getCross('Added to cart'))
      wait(4999)

      expect(getMessages()).toHaveLength(1)

      wait(1)

      expect(getMessages()).toEqual([])
    },
  )

  test('holds the messages while the document is hidden', () => {
    render(<Toaster />)

    act(() => toast.success('Added to cart'))

    hideDocument(true)
    wait(60000)

    expect(getMessages()).toHaveLength(1)

    hideDocument(false)
    wait(5000)

    expect(getMessages()).toEqual([])
  })

  test('closes a message by its cross', () => {
    render(<Toaster />)

    act(() => toast.error('Could not save the changes'))

    fireEvent.click(getCross('Could not save the changes'))

    expect(getMessages()).toEqual([])
  })

  test('moves the focus to a neighbour when a cross is pressed by key', () => {
    render(<Toaster />)

    act(() => {
      toast.error('First')
      toast.error('Second')
    })

    fireEvent.click(getCross('First'))

    expect(document.activeElement).toBe(getCross('Second'))
  })

  test('returns the focus where it was after the last message', () => {
    render(
      <>
        <button type="button">Save</button>
        <Toaster />
      </>,
    )

    act(() => toast.error('First'))

    const saveButton = screen.getByRole('button', { name: 'Save' })

    act(() => {
      saveButton.focus()
      getCross('First').focus()
    })

    fireEvent.click(getCross('First'))

    expect(document.activeElement).toBe(saveButton)
  })

  test('leaves the focus alone when a cross is clicked', () => {
    render(<Toaster />)

    act(() => {
      toast.error('First')
      toast.error('Second')
    })

    fireEvent.click(getCross('First'), { detail: 1 })

    expect(document.activeElement).toBe(document.body)
  })

  test('has live regions before the first message', () => {
    render(<Toaster />)

    expect(screen.getByRole('status').getAttribute('aria-atomic')).toBe('false')
    expect(screen.getByRole('alert').getAttribute('aria-atomic')).toBe('false')
  })

  test('puts a success into status and an error into alert', () => {
    render(<Toaster />)

    act(() => {
      toast.success('Added to cart')
      toast.error('Could not save the changes')
    })

    expect(screen.getByRole('status').textContent).toBe('Added to cart')
    expect(screen.getByRole('alert').textContent).toBe(
      'Could not save the changes',
    )
  })

  test('goes into an open dialog and back', async () => {
    render(
      <>
        <dialog aria-label="Review" />
        <Toaster />
      </>,
    )

    const dialog = screen.getByRole('dialog', { hidden: true })
    const pageStatus = screen.getByRole('status')

    await openDialog(dialog, true)
    act(() => toast.success('Saved'))

    expect(
      within(dialog).getByRole('region', { name: 'Notifications' }),
    ).toBeDefined()
    expect(within(dialog).getByRole('status').textContent).toBe('Saved')
    expect(pageStatus.textContent).toBe('')

    await openDialog(dialog, false)

    expect(within(dialog).queryByRole('region', { hidden: true })).toBeNull()
    expect(getMessages()).toEqual(['Saved'])
    expect(screen.getByRole('status')).toBe(pageStatus)
    expect(pageStatus.textContent).toBe('Saved')
  })

  test('has no accessibility violations', async () => {
    jest.useRealTimers()
    render(<Toaster />)

    act(() => {
      toast.success('Added to cart')
      toast.error('Could not save the changes')
    })

    const violations = await findViolations(document.body)

    expect(violations).toEqual([])
  })
})
