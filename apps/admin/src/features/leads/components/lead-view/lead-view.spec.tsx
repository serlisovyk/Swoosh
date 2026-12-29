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
import { API_FAILURE_CODE } from '@swoosh/shared'
import {
  createCustomOrder,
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

describe('LeadView', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('shows a custom order with contacts to press', async () => {
    const api = stubLeadApi()

    renderPanel(CUSTOM_ORDER)

    await findHeading('Custom order')

    expect(screen.getByText(/^Received Dec 27, 2026, 10:42\sAM$/)).toBeDefined()
    expect(
      within(await findRegion('Message')).getByText(
        'A pair in size 47, please.',
      ),
    ).toBeDefined()

    const contacts = within(await findRegion('Contacts'))

    expect(contacts.getByText('Jane Doe')).toBeDefined()
    expect(
      contacts
        .getByRole('link', { name: 'jane@example.com' })
        .getAttribute('href'),
    ).toBe('mailto:jane@example.com')
    expect(
      contacts.getByRole('link', { name: '5550100' }).getAttribute('href'),
    ).toBe('tel:5550100')
    expect(screen.getByText('The sender does not see it')).toBeDefined()
    expect(screen.getByRole('combobox', { name: 'Status' }).textContent).toBe(
      'New',
    )
    expect(
      screen.getByRole('link', { name: 'Back to custom orders' }),
    ).toBeDefined()
    expect(api.journal).toHaveBeenCalledWith({
      input: { subjectId: 'request-1', page: 1, pageSize: 20 },
    })
  })

  test('shows a message, without a phone', async () => {
    stubLeadApi(createMessage())

    renderPanel('/leads/messages/request-2')

    await findHeading('Message')

    const contacts = within(await findRegion('Contacts'))

    expect(contacts.getAllByRole('link')).toHaveLength(1)
    expect(screen.getByRole('link', { name: 'Back to messages' })).toBeDefined()
  })

  test('says when there is no message', async () => {
    stubLeadApi(createCustomOrder({ message: null }))

    renderPanel(CUSTOM_ORDER)

    const message = await findRegion('Message')

    expect(within(message).getByText('No message')).toBeDefined()
  })

  test('leads back to the list as it was left', async () => {
    stubLeadApi()
    const { router } = renderPanel('/leads/custom-orders?status=new')

    fireEvent.click(await screen.findByRole('link', { name: 'Jane Doe' }))
    fireEvent.click(
      await screen.findByRole('link', { name: 'Back to custom orders' }),
    )

    await waitFor(() =>
      expect(router.state.location.search).toBe('?status=new'),
    )
  })

  test.each([API_FAILURE_CODE.NOT_FOUND, API_FAILURE_CODE.BAD_REQUEST])(
    'says that there is no request on %s',
    async (code) => {
      const api = stubLeadApi()
      api.read.mockReturnValue(createRefusal(code))

      renderPanel('/leads/messages/nothing')

      await findHeading('Message not found')

      expect(screen.getByRole('link', { name: 'Go to messages' })).toBeDefined()
    },
  )

  test('retries a request that failed to load', async () => {
    const api = stubLeadApi()
    api.read.mockReturnValueOnce(createRefusal(API_FAILURE_CODE.INTERNAL))

    renderPanel(CUSTOM_ORDER)

    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))

    expect(await findRegion('Contacts')).toBeDefined()
  })

  test('keeps an address of a sender from filling in the letter', async () => {
    stubLeadApi(createCustomOrder({ email: 'a?bcc=x&y@example.com' }))

    renderPanel(CUSTOM_ORDER)

    const link = await screen.findByRole('link', {
      name: 'a?bcc=x&y@example.com',
    })

    expect(link.getAttribute('href')).toBe('mailto:a%3Fbcc%3Dx%26y@example.com')
  })
})
