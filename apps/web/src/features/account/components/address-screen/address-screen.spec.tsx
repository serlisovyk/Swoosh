import { ApolloProvider } from '@apollo/client/react'
import { afterEach, describe, expect, test } from '@jest/globals'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { endSession } from '@/shared/apollo'
import type { Session } from '@/shared/session/types'
import { JANE, LOGGED_IN } from '@/tests/constants'
import { createApiClient, createSessionWrapper } from '@/tests/utils'
import { dismissToast, getToasts } from '@ui/utils'
import { AddressScreen } from './address-screen'

const ADDRESS = {
  __typename: 'Address',
  company: 'Acme',
  region: 'North Region',
  city: 'Springfield',
  street: 'Main Street',
  house: '37/2',
  postalCode: '056734',
}

const CLEARED_FIELDS = {
  company: null,
  region: null,
  city: null,
  street: null,
  house: null,
  postalCode: null,
}

const NO_ADDRESS = { __typename: 'Address', ...CLEARED_FIELDS }

function savedAnswer(address: object | null) {
  return { data: { myAddress: address } }
}

function updatedAnswer(address: object) {
  return { data: { updateAddress: address } }
}

function renderScreen(
  api: ReturnType<typeof createApiClient>,
  session: Session = LOGGED_IN,
) {
  render(
    <ApolloProvider client={api.client}>
      <AddressScreen />
    </ApolloProvider>,
    { wrapper: createSessionWrapper(session) },
  )
}

async function openScreen(address: object | null, session?: Session) {
  const api = createApiClient()
  api.answer.mockReturnValueOnce(savedAnswer(address))

  renderScreen(api, session)

  await screen.findByRole('heading', { level: 2 })

  return api
}

function getInput(label: string) {
  return screen.getByLabelText<HTMLInputElement>(label)
}

function type(label: string, value: string) {
  fireEvent.change(getInput(label), { target: { value } })
}

function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}

function readHeading() {
  return screen.getByRole('heading', { level: 2 }).textContent
}

function readFocused() {
  return document.activeElement?.textContent
}

function readToasts() {
  return getToasts().map(({ text }) => text)
}

function findHeading(name: string) {
  return screen.findByRole('heading', { level: 2, name })
}

describe('AddressScreen', () => {
  afterEach(() => {
    cleanup()
    getToasts().forEach(({ id }) => dismissToast(id))
  })

  test.each([
    ['was never saved', null],
    ['has every field empty', NO_ADDRESS],
  ])('says that there is no address when it %s', async (_case, address) => {
    await openScreen(address)

    expect(readHeading()).toBe('My address')
    expect(screen.getByText('No address yet')).toBeDefined()
    expect(screen.getByRole('button', { name: 'Add address' })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull()
  })

  test('shows the saved address with the person', async () => {
    await openScreen(ADDRESS)

    expect(readHeading()).toBe('My delivery address')

    for (const text of [
      'Jane Doe',
      'Acme',
      'Main Street, 37/2',
      'Springfield',
      'North Region',
      '056734',
      '12025550123',
      'jane@example.com',
    ]) {
      expect(screen.getByText(text)).toBeDefined()
    }
  })

  test('leaves out what is missing', async () => {
    const user = { ...JANE, name: null, phone: null }
    const address = { ...NO_ADDRESS, house: '5' }

    await openScreen(address, { ...LOGGED_IN, user })

    expect(screen.getByText('5')).toBeDefined()
    expect(screen.queryByRole('heading', { level: 3 })).toBeNull()
    expect(screen.queryByText('Phone')).toBeNull()
    expect(screen.getByText('Email')).toBeDefined()
  })

  test('saves a new address and shows it without reading again', async () => {
    const api = await openScreen(null)
    const saved = { ...NO_ADDRESS, city: 'Springfield' }
    api.answer.mockReturnValueOnce(updatedAnswer(saved))

    click('Add address')

    expect(readFocused()).toBe('Edit address')

    type('City', ' Springfield ')
    type('Street', '  ')
    click('Save')

    await findHeading('My delivery address')

    expect(api.request.mock.calls[1]?.[0]).toEqual({
      input: { ...CLEARED_FIELDS, city: 'Springfield' },
    })
    expect(api.answer.mock.calls).toEqual([['MyAddress'], ['UpdateAddress']])
    expect(screen.getByText('Springfield')).toBeDefined()
    expect(readToasts()).toEqual(['Your address is saved.'])
    expect(readFocused()).toBe('My delivery address')
  })

  test('forgets what was typed after a cancel', async () => {
    const api = await openScreen(ADDRESS)

    click('Edit')

    expect(getInput('City').value).toBe('Springfield')

    type('City', 'Shelbyville')
    click('Cancel')

    expect(readFocused()).toBe('My delivery address')

    click('Edit')

    expect(getInput('City').value).toBe('Springfield')
    expect(api.answer.mock.calls).toEqual([['MyAddress']])
  })

  test('deletes every field at once', async () => {
    const api = await openScreen(ADDRESS)
    api.answer.mockReturnValueOnce(updatedAnswer(NO_ADDRESS))

    click('Delete')

    await findHeading('My address')

    expect(api.request.mock.calls[1]?.[0]).toEqual({
      input: CLEARED_FIELDS,
    })

    await waitFor(() => expect(readFocused()).toBe('My address'))

    expect(readToasts()).toEqual(['Your address is deleted.'])
  })

  test('keeps the address when it was not deleted', async () => {
    const api = await openScreen(ADDRESS)
    api.answer.mockReturnValueOnce(new TypeError('Failed to fetch'))

    click('Delete')

    await waitFor(() => expect(readToasts()).toHaveLength(1))

    expect(readToasts()[0]).toContain('cannot be reached')
    expect(screen.getByText('Springfield')).toBeDefined()
  })

  test('tells the browser what to fill in', async () => {
    await openScreen(ADDRESS)

    click('Edit')

    const filled = screen
      .getAllByRole<HTMLInputElement>('textbox')
      .map((input) => [input.name, input.autocomplete])

    expect(filled).toEqual([
      ['company', 'organization'],
      ['region', 'address-level1'],
      ['city', 'address-level2'],
      ['street', 'address-line1'],
      ['postalCode', 'postal-code'],
      ['house', 'address-line2'],
    ])
  })

  test('puts a refusal of the API under its field', async () => {
    const api = await openScreen(ADDRESS)

    api.answer.mockReturnValueOnce({
      errors: [
        {
          message: 'Validation failed',
          extensions: {
            code: 'VALIDATION_FAILED',
            fields: { postalCode: 'TOO_LONG' },
          },
        },
      ],
    })

    click('Edit')
    type('City', 'Shelbyville')

    click('Save')

    const message = await screen.findByText('Use up to 100 characters.')

    expect(getInput('Postal code').getAttribute('aria-describedby')).toBe(
      message.id,
    )
    expect(getInput('City').value).toBe('Shelbyville')
  })

  test('refuses a long value before asking the API', async () => {
    const api = await openScreen(null)

    click('Add address')
    type('Company', 'a'.repeat(101))
    type('City', `${'a'.repeat(100)} `)

    click('Save')

    await screen.findByText('Use up to 100 characters.')

    expect(getInput('Company').getAttribute('aria-invalid')).toBe('true')
    expect(getInput('City').getAttribute('aria-invalid')).toBeNull()
    expect(api.answer.mock.calls).toEqual([['MyAddress']])
  })

  test('says why the address was not saved', async () => {
    const api = await openScreen(null)
    api.answer.mockReturnValueOnce(new TypeError('Failed to fetch'))

    click('Add address')
    type('City', 'Springfield')

    click('Save')

    const alert = await screen.findByRole('alert')

    expect(alert.textContent).toContain('cannot be reached')
    expect(getInput('City').value).toBe('Springfield')
  })

  test('shows a placeholder while the address is read', () => {
    const api = createApiClient()
    api.answer.mockReturnValueOnce(savedAnswer(null))

    renderScreen(api)

    expect(
      screen.getByRole('region', { name: 'Loading account' }),
    ).toBeDefined()
  })

  test('says why the address cannot be shown and tries again', async () => {
    const api = createApiClient()

    api.answer
      .mockReturnValueOnce(new TypeError('Failed to fetch'))
      .mockReturnValueOnce(savedAnswer(ADDRESS))

    renderScreen(api)
    const alert = await screen.findByRole('alert')

    click('Try again')

    await findHeading('My delivery address')

    expect(alert.textContent).toContain('cannot be reached')
  })

  test('does not show the address to the next person', async () => {
    const api = await openScreen(ADDRESS)

    cleanup()

    api.answer.mockReturnValueOnce(savedAnswer(null))

    await endSession(api.client)

    renderScreen(api)

    expect(screen.queryByText('Springfield')).toBeNull()

    await findHeading('My address')

    expect(screen.queryByText('Springfield')).toBeNull()
  })
})
