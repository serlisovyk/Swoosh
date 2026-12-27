import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { STAFF_NOTE_MAX_LENGTH } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import type { ApiAnswer, OrderOverrides } from '@/tests/types'
import {
  createOrderAnswer,
  createRefusal,
  installPopoverStubs,
  renderPanel,
  stubOrderApi,
} from '@/tests/utils'

function createNoteAnswer(note: string | null, noteVersion: number) {
  const changeOrderNote = {
    __typename: 'AdminOrder',
    id: 'order-10214',
    note,
    noteVersion,
  }

  return { data: { changeOrderNote } }
}

const CHANGED_REFUSAL = {
  errors: [
    {
      message: 'Refused',
      extensions: {
        code: 'VALIDATION_FAILED',
        fields: { version: 'CHANGED' },
      },
    },
  ],
}

async function openOrder(overrides: OrderOverrides = {}) {
  const api = stubOrderApi(createOrderAnswer(overrides))
  renderPanel('/orders/order-10214')

  await screen.findByRole('heading', { level: 1, name: 'Order 10214' })

  return api
}

function getField() {
  return screen.getByRole<HTMLTextAreaElement>('textbox', {
    name: 'Note of the staff',
  })
}

function getSave() {
  return screen.getByRole<HTMLButtonElement>('button', { name: /Save/ })
}

function write(text: string) {
  fireEvent.change(getField(), { target: { value: text } })
}

function getWarning() {
  return screen.getByRole('status', { name: 'Changes of the note' })
}

describe('OrderNote', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('holds the saved note and offers nothing to save', async () => {
    await openOrder({ note: 'Call before noon' })

    const field = getField()

    expect(field.value).toBe('Call before noon')
    expect(field.maxLength).toBe(STAFF_NOTE_MAX_LENGTH)
    expect(
      document.getElementById(field.getAttribute('aria-describedby') ?? '')
        ?.textContent,
    ).toBe('Buyers do not see it')
    expect(getSave().disabled).toBe(true)

    write('  Call before noon  ')

    expect(getSave().disabled).toBe(true)

    write('Call after noon')

    expect(getSave().disabled).toBe(false)
  })

  test('saves the note with the version that was read', async () => {
    const success = jest.spyOn(toast, 'success')
    const api = await openOrder({ noteVersion: 3 })
    api.changeNote.mockReturnValue(createNoteAnswer('Call first', 4))

    write('  Call first ')
    fireEvent.click(getSave())

    await waitFor(() =>
      expect(success).toHaveBeenCalledWith('The note is saved'),
    )

    expect(api.changeNote).toHaveBeenCalledWith({
      id: 'order-10214',
      input: { note: 'Call first', version: 3 },
    })
    expect(getField().value).toBe('Call first')
    expect(getSave().disabled).toBe(true)
  })

  test('keeps the focus in the note when its button turns off', async () => {
    const api = await openOrder()
    api.changeNote.mockReturnValue(createNoteAnswer('Call first', 2))

    write('Call first')
    getSave().focus()
    fireEvent.click(getSave())

    await waitFor(() => expect(getSave().disabled).toBe(true))

    expect(document.activeElement?.contains(getField())).toBe(true)
    expect(document.activeElement).not.toBe(document.body)
  })

  test('removes the note by an empty text', async () => {
    const api = await openOrder({ note: 'Old', noteVersion: 2 })
    api.changeNote.mockReturnValue(createNoteAnswer(null, 3))

    write('   ')
    fireEvent.click(getSave())

    await waitFor(() => expect(getSave().disabled).toBe(true))
    await waitFor(() => expect(getField().value).toBe(''))

    expect(api.changeNote).toHaveBeenCalledWith({
      id: 'order-10214',
      input: { note: null, version: 2 },
    })
  })

  test('keeps the text after a failure', async () => {
    const error = jest.spyOn(toast, 'error')
    const api = await openOrder()
    api.changeNote.mockReturnValue(createRefusal('NOT_FOUND'))

    write('Call first')
    fireEvent.click(getSave())

    await waitFor(() => expect(error).toHaveBeenCalled())

    expect(getField().value).toBe('Call first')

    await waitFor(() => expect(getSave().disabled).toBe(false))
  })

  test('saves once while the answer is awaited', async () => {
    const pending = Promise.withResolvers<ApiAnswer>()
    const api = await openOrder()
    api.changeNote.mockReturnValue(pending.promise)

    write('Call first')
    fireEvent.click(getSave())

    await waitFor(() =>
      expect(getSave().getAttribute('aria-busy')).toBe('true'),
    )

    fireEvent.click(getSave())
    write('Call first, then write')
    pending.resolve(createNoteAnswer('Call first', 2))

    await waitFor(() => expect(getSave().getAttribute('aria-busy')).toBeNull())

    expect(api.changeNote).toHaveBeenCalledTimes(1)
    expect(getField().value).toBe('Call first, then write')
    expect(getSave().disabled).toBe(false)
  })

  test('keeps a text put back to the old one while saving', async () => {
    const pending = Promise.withResolvers<ApiAnswer>()
    const api = await openOrder({ note: 'Old' })
    api.changeNote.mockReturnValue(pending.promise)

    write('New')
    fireEvent.click(getSave())
    await waitFor(() =>
      expect(getSave().getAttribute('aria-busy')).toBe('true'),
    )
    write('Old')
    pending.resolve(createNoteAnswer('New', 2))

    await waitFor(() => expect(getSave().getAttribute('aria-busy')).toBeNull())

    expect(getField().value).toBe('Old')
    expect(getSave().disabled).toBe(false)
  })

  test('leaves the focus on the button after a failure', async () => {
    const error = jest.spyOn(toast, 'error')
    const api = await openOrder()
    api.changeNote.mockReturnValue(createRefusal('NOT_FOUND'))

    write('Call first')
    getSave().focus()
    fireEvent.click(getSave())

    await waitFor(() => expect(error).toHaveBeenCalled())
    await waitFor(() => expect(getSave().getAttribute('aria-busy')).toBeNull())

    expect(document.activeElement).toBe(getSave())
  })

  test('shows each newer note when others are faster twice', async () => {
    const api = await openOrder({ note: 'Old', noteVersion: 1 })
    api.changeNote.mockReturnValue(CHANGED_REFUSAL)
    api.order.mockReturnValue(
      createOrderAnswer({ note: 'By Maria', noteVersion: 2 }),
    )

    write('Mine')
    fireEvent.click(getSave())
    await within(getWarning()).findByText('By Maria')

    api.order.mockReturnValue(
      createOrderAnswer({ note: 'By John', noteVersion: 3 }),
    )
    await waitFor(() => expect(getSave().disabled).toBe(false))
    fireEvent.click(getSave())

    expect(await within(getWarning()).findByText('By John')).toBeDefined()

    api.changeNote.mockReturnValue(createNoteAnswer('Mine', 4))
    await waitFor(() => expect(getSave().getAttribute('aria-busy')).toBeNull())
    fireEvent.click(getSave())

    await waitFor(() => expect(getWarning().textContent).toBe(''))

    expect(api.changeNote).toHaveBeenLastCalledWith({
      id: 'order-10214',
      input: { note: 'Mine', version: 3 },
    })
  })

  test.each([
    ['Written by Maria', 'Written by Maria'],
    [null, 'The note was removed'],
  ])(
    'shows a note saved meanwhile: %s, and replaces it',
    async (theirs, shown) => {
      const error = jest.spyOn(toast, 'error')
      const api = await openOrder({ note: 'Old', noteVersion: 1 })
      api.changeNote.mockReturnValue(CHANGED_REFUSAL)
      api.order.mockReturnValue(
        createOrderAnswer({ note: theirs, noteVersion: 2 }),
      )

      expect(getWarning().textContent).toBe('')

      write('Mine')
      fireEvent.click(getSave())

      expect(
        await within(getWarning()).findByText(
          'Someone changed the note while you were writing',
        ),
      ).toBeDefined()
      expect(within(getWarning()).getByText(shown)).toBeDefined()
      expect(getField().value).toBe('Mine')
      expect(error).not.toHaveBeenCalled()

      api.changeNote.mockReturnValue(createNoteAnswer('Mine', 3))
      await waitFor(() => expect(getSave().disabled).toBe(false))
      fireEvent.click(getSave())

      await waitFor(() => expect(getWarning().textContent).toBe(''))

      expect(api.changeNote).toHaveBeenLastCalledWith({
        id: 'order-10214',
        input: { note: 'Mine', version: 2 },
      })
      expect(getField().value).toBe('Mine')
    },
  )

  test('keeps the text when their note can not be read', async () => {
    const error = jest.spyOn(toast, 'error')
    const api = await openOrder()
    api.changeNote.mockReturnValue(CHANGED_REFUSAL)
    api.order.mockReturnValue(new Error('Network is down'))

    write('Mine')
    fireEvent.click(getSave())

    await waitFor(() =>
      expect(error).toHaveBeenCalledWith(
        'The shop cannot be reached. Check the connection and retry.',
      ),
    )

    expect(getField().value).toBe('Mine')
    expect(getWarning().textContent).toBe('')
  })
})
