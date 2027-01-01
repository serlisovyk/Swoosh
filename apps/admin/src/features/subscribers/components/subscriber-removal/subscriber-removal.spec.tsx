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
import {
  createRefusal,
  createSubscriber,
  createSubscribersAnswer,
  findSubscriberRow,
  getSubscriberRows,
  installDialogStubs,
  installPopoverStubs,
  NINA_SUBSCRIBER,
  OMAR_SUBSCRIBER,
  renderPanel,
  stubSubscribersApi,
} from '@/tests/utils'

const DELETED = { data: { deleteNewsletterSubscription: true } }

function getDeleteButton(email: string) {
  return screen.getByRole('button', { name: `Delete ${email}` })
}

async function askToDelete(email: string) {
  await findSubscriberRow(email)

  fireEvent.click(getDeleteButton(email))

  return within(screen.getByRole('dialog'))
}

function confirm() {
  const dialog = within(screen.getByRole('dialog'))

  fireEvent.click(dialog.getByRole('button', { name: 'Delete' }))
}

describe('SubscriberRemoval', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('asks with the address before it deletes', async () => {
    const api = stubSubscribersApi()

    renderPanel('/subscribers')
    const dialog = await askToDelete('nina@example.com')

    expect(
      dialog.getByRole('heading', { name: 'Delete nina@example.com?' }),
    ).toBeDefined()
    expect(
      dialog.getByText(
        'The address leaves the list. A CSV file downloaded earlier still has it. The person can subscribe again on the site.',
      ),
    ).toBeDefined()
    expect(dialog.queryByText('This can not be undone.')).toBeNull()

    fireEvent.click(dialog.getByRole('button', { name: 'Go back' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.change).not.toHaveBeenCalled()
  })

  test.each([
    ['nina@example.com', 'omar', OMAR_SUBSCRIBER],
    ['omar@example.com', 'nina', NINA_SUBSCRIBER],
  ])('deletes %s and goes to the next row', async (email, left, rest) => {
    const api = stubSubscribersApi()
    api.change.mockReturnValue(DELETED)

    renderPanel('/subscribers')
    await askToDelete(email)
    api.list.mockReturnValue(createSubscribersAnswer([rest]))

    confirm()

    await waitFor(() => expect(getSubscriberRows()).toHaveLength(1))

    expect(screen.getAllByText('Subscriber deleted')).not.toHaveLength(0)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(getDeleteButton(`${left}@example.com`))
    expect(api.change).toHaveBeenCalledWith('DeleteNewsletterSubscription', {
      id: email.split('@')[0],
    })

    await waitFor(() => expect(api.list).toHaveBeenCalledTimes(2))
  })

  test('opens the previous page after the last row of the last one', async () => {
    const api = stubSubscribersApi()
    api.list.mockReturnValue(
      createSubscribersAnswer([createSubscriber('nina')], 21),
    )
    api.change.mockReturnValue(DELETED)

    const { router } = renderPanel('/subscribers?page=2')

    await askToDelete('nina@example.com')
    api.list.mockReturnValue(createSubscribersAnswer([], 20))

    confirm()

    await waitFor(() => expect(router.state.location.search).toBe(''))

    expect(document.activeElement).toBe(
      screen.getByRole('region', { name: 'Results' }),
    )
  })

  test('says that someone else was faster and reads the list again', async () => {
    const api = stubSubscribersApi()
    api.change.mockReturnValue(createRefusal('NOT_FOUND'))

    renderPanel('/subscribers')
    await askToDelete('nina@example.com')
    api.list.mockReturnValue(createSubscribersAnswer([OMAR_SUBSCRIBER]))

    confirm()

    await waitFor(() => expect(getSubscriberRows()).toHaveLength(1))

    expect(
      screen.getAllByText('The subscriber was already deleted'),
    ).not.toHaveLength(0)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.list).toHaveBeenCalledTimes(2)
  })

  test('keeps the question open after any other failure', async () => {
    const api = stubSubscribersApi()
    api.change.mockReturnValue(createRefusal('INTERNAL'))

    renderPanel('/subscribers')
    await askToDelete('nina@example.com')

    confirm()

    await screen.findAllByText('Something went wrong. Try again.')

    expect(screen.getByRole('dialog')).toBeDefined()
    expect(getSubscriberRows()).toHaveLength(2)
  })

  test('sends once, and stays open while it sends', async () => {
    const api = stubSubscribersApi()
    api.change.mockReturnValue(new Promise(() => {}))

    renderPanel('/subscribers')
    const dialog = await askToDelete('nina@example.com')

    confirm()
    await dialog.findByRole('button', { busy: true })
    fireEvent.click(dialog.getByRole('button', { busy: true }))
    fireEvent.click(dialog.getByRole('button', { name: 'Go back' }))

    expect(screen.getByRole('dialog')).toBeDefined()
    expect(api.change).toHaveBeenCalledTimes(1)
  })
})
