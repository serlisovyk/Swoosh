import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import {
  act,
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { API_FAILURE_CODE } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import type { ApiAnswer } from '@/tests/types'
import {
  createCustomOrder,
  createLeadAnswer,
  createMessage,
  createRefusal,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubLeadApi,
} from '@/tests/utils'

const CUSTOM_ORDER = '/leads/custom-orders/request-1'

function findHeading(name: string) {
  return screen.findByRole('heading', { level: 1, name })
}

function findRegion(name: string) {
  return screen.findByRole('region', { name })
}

function chooseStatus(label: string) {
  fireEvent.click(screen.getByRole('combobox', { name: 'Status' }))
  fireEvent.click(screen.getByRole('option', { name: label }))
}

function createStatusAnswer(status: string) {
  const lead = { __typename: 'IndividualOrder', id: 'request-1', status }

  return { data: { lead } }
}

function writeNote(text: string) {
  fireEvent.change(screen.getByRole('textbox', { name: 'Note of the staff' }), {
    target: { value: text },
  })
}

function saveNote() {
  fireEvent.click(screen.getByRole('button', { name: 'Save' }))
}

async function openDeletion(title: string) {
  fireEvent.click(await screen.findByRole('button', { name: 'Delete' }))

  return within(screen.getByRole('dialog', { name: title }))
}

describe('LeadView changes', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('saves a chosen status at once and reads the history anew', async () => {
    const success = jest.spyOn(toast, 'success')
    const pending = Promise.withResolvers<ApiAnswer>()
    const api = stubLeadApi()
    api.change.mockReturnValue(pending.promise)

    renderPanel(CUSTOM_ORDER)

    await findRegion('Contacts')
    await waitFor(() => expect(api.journal).toHaveBeenCalledTimes(1))
    chooseStatus('Contacted')

    const field = screen.getByRole('combobox', { name: 'Status' })

    await waitFor(() => expect(field.textContent).toBe('Contacted'))
    chooseStatus('Spam')
    pending.resolve(createStatusAnswer('CONTACTED'))

    await waitFor(() =>
      expect(success).toHaveBeenCalledWith('The status is saved'),
    )
    await waitFor(() => expect(api.journal).toHaveBeenCalledTimes(2))

    expect(field.textContent).toBe('Contacted')
    expect(api.change).toHaveBeenCalledTimes(1)
    expect(api.change).toHaveBeenCalledWith('ChangeCustomOrderStatus', {
      id: 'request-1',
      input: { status: 'CONTACTED' },
    })
  })

  test('puts the old status back after a refusal', async () => {
    const error = jest.spyOn(toast, 'error')
    const api = stubLeadApi()
    api.change.mockReturnValue(createRefusal(API_FAILURE_CODE.INTERNAL))

    renderPanel(CUSTOM_ORDER)

    await findRegion('Contacts')
    chooseStatus('Spam')

    await waitFor(() => expect(error).toHaveBeenCalled())

    await waitFor(() =>
      expect(screen.getByRole('combobox', { name: 'Status' }).textContent).toBe(
        'New',
      ),
    )
  })

  test('shows that a request was deleted when its status is changed', async () => {
    const error = jest.spyOn(toast, 'error')
    const api = stubLeadApi()
    api.change.mockReturnValue(createRefusal(API_FAILURE_CODE.NOT_FOUND))

    renderPanel(CUSTOM_ORDER)

    await findRegion('Contacts')
    api.read.mockReturnValue(createRefusal(API_FAILURE_CODE.NOT_FOUND))
    chooseStatus('Spam')

    expect(await findHeading('Custom order not found')).toBeDefined()
    expect(error).toHaveBeenCalledWith(
      'The custom order has been deleted meanwhile',
    )
  })

  test('saves the note with the version that was read', async () => {
    const api = stubLeadApi(createMessage({ noteVersion: 3 }))
    api.change.mockReturnValue({
      data: {
        lead: {
          __typename: 'ContactRequest',
          id: 'request-2',
          note: 'Call first',
          noteVersion: 4,
        },
      },
    })

    renderPanel('/leads/messages/request-2')

    await findRegion('Contacts')
    writeNote('Call first')
    saveNote()

    await waitFor(() =>
      expect(api.change).toHaveBeenCalledWith('ChangeMessageNote', {
        id: 'request-2',
        input: { note: 'Call first', version: 3 },
      }),
    )
  })

  test('keeps the note of a request that was deleted meanwhile', async () => {
    const error = jest.spyOn(toast, 'error')
    const api = stubLeadApi()
    api.change.mockReturnValue(createRefusal(API_FAILURE_CODE.NOT_FOUND))

    renderPanel(CUSTOM_ORDER)

    await findRegion('Contacts')
    writeNote('Call first')
    saveNote()

    await waitFor(() =>
      expect(error).toHaveBeenCalledWith(
        'The custom order has been deleted meanwhile, so the note was not saved',
      ),
    )

    expect(
      screen.getByRole<HTMLTextAreaElement>('textbox', {
        name: 'Note of the staff',
      }).value,
    ).toBe('Call first')
  })

  test('shows the note that someone saved meanwhile', async () => {
    const api = stubLeadApi()
    api.change.mockReturnValue({
      errors: [
        {
          message: 'Refused',
          extensions: {
            code: 'VALIDATION_FAILED',
            fields: { version: 'CHANGED' },
          },
        },
      ],
    })

    renderPanel(CUSTOM_ORDER)

    await findRegion('Contacts')
    api.read.mockReturnValue(
      createLeadAnswer(createCustomOrder({ note: 'By Maria', noteVersion: 2 })),
    )
    writeNote('Mine')
    saveNote()

    expect(await screen.findByText('By Maria')).toBeDefined()
  })

  test('leaves alone a page opened while the deletion was sent', async () => {
    const success = jest.spyOn(toast, 'success')
    const pending = Promise.withResolvers<ApiAnswer>()
    const api = stubLeadApi()
    api.change.mockReturnValue(pending.promise)

    const { router } = renderPanel(CUSTOM_ORDER)

    const dialog = await openDeletion('Delete this custom order?')
    fireEvent.click(dialog.getByRole('button', { name: 'Delete' }))

    await act(() => router.navigate('/journal'))

    await act(async () => pending.resolve({ data: { isDeleted: true } }))

    await waitFor(() =>
      expect(success).toHaveBeenCalledWith('The custom order is deleted'),
    )

    expect(router.state.location.pathname).toBe('/journal')
  })

  test('deletes a request after a confirmation', async () => {
    const success = jest.spyOn(toast, 'success')
    const api = stubLeadApi()
    api.change.mockReturnValue({ data: { isDeleted: true } })

    const { client, router } = renderPanel(CUSTOM_ORDER)

    const dialog = await openDeletion('Delete this custom order?')

    expect(
      dialog.getByText(
        'The name, the contacts, the message and the note are removed.',
      ),
    ).toBeDefined()
    expect(dialog.getByText('This can not be undone.')).toBeDefined()

    fireEvent.click(dialog.getByRole('button', { name: 'Delete' }))

    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/leads/custom-orders'),
    )

    expect(success).toHaveBeenCalledWith('The custom order is deleted')
    expect(api.change).toHaveBeenCalledWith('DeleteCustomOrder', {
      id: 'request-1',
    })
    expect(router.state.historyAction).toBe('REPLACE')
    expect(api.read).toHaveBeenCalledTimes(1)

    await waitFor(() =>
      expect(client.extract()).not.toHaveProperty([
        'IndividualOrder:request-1',
        'note',
      ]),
    )
  })

  test('deletes nothing on "Go back"', async () => {
    const api = stubLeadApi()

    renderPanel(CUSTOM_ORDER)

    const dialog = await openDeletion('Delete this custom order?')

    fireEvent.click(dialog.getByRole('button', { name: 'Go back' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.change).not.toHaveBeenCalled()
  })

  test('leads to the list when the request is already deleted', async () => {
    const success = jest.spyOn(toast, 'success')
    const api = stubLeadApi(createMessage())
    api.change.mockReturnValue(createRefusal(API_FAILURE_CODE.NOT_FOUND))

    const { router } = renderPanel('/leads/messages/request-2')

    const dialog = await openDeletion('Delete this message?')

    fireEvent.click(dialog.getByRole('button', { name: 'Delete' }))

    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/leads/messages'),
    )

    expect(success).toHaveBeenCalledWith('The message was already deleted')
  })

  test('stays after a removal that failed', async () => {
    const error = jest.spyOn(toast, 'error')
    const api = stubLeadApi()
    api.change.mockReturnValue(createRefusal(API_FAILURE_CODE.INTERNAL))

    const { router } = renderPanel(CUSTOM_ORDER)

    const dialog = await openDeletion('Delete this custom order?')

    fireEvent.click(dialog.getByRole('button', { name: 'Delete' }))

    await waitFor(() => expect(error).toHaveBeenCalled())
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    expect(router.state.location.pathname).toBe(CUSTOM_ORDER)
  })
})
