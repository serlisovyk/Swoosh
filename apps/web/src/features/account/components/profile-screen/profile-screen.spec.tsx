import { Activity } from 'react'
import { ApolloProvider } from '@apollo/client/react'
import { afterEach, describe, expect, test } from '@jest/globals'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { useSession } from '@/shared/session'
import { SessionProvider } from '@/shared/session/providers'
import { JANE, JANE_ANSWER } from '@/tests/constants'
import { createApiClient } from '@/tests/utils'
import { dismissToast, getToasts } from '@ui/utils'
import { ProfileScreen } from './profile-screen'

function savedAnswer(name: string | null, phone: string | null) {
  return { data: { updateProfile: { ...JANE, name, phone } } }
}

function SessionName() {
  const { user } = useSession()

  return <output>{user?.name}</output>
}

async function renderScreen() {
  const api = createApiClient()
  api.answer.mockReturnValueOnce(JANE_ANSWER)

  function Page({ isHidden = false }) {
    return (
      <ApolloProvider client={api.client}>
        <SessionProvider>
          <SessionName />
          <Activity mode={isHidden ? 'hidden' : 'visible'}>
            <ProfileScreen />
          </Activity>
        </SessionProvider>
      </ApolloProvider>
    )
  }

  const { rerender } = render(<Page />)

  await screen.findByLabelText('Name')

  function leaveAndComeBack() {
    rerender(<Page isHidden />)
    rerender(<Page />)
  }

  return { ...api, leaveAndComeBack }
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

function readProfile() {
  return [getInput('Name').value, getInput('Phone').value]
}

function readToasts() {
  return getToasts().map(({ text }) => text)
}

async function findSent(name: string) {
  const button = screen.getByRole('button', { name })

  await waitFor(() => expect(button.getAttribute('aria-busy')).toBeNull())
}

async function findSaved() {
  await waitFor(() => expect(readToasts()).toEqual(['Your profile is saved.']))
  await findSent('Save')
}

describe('ProfileScreen', () => {
  afterEach(() => {
    cleanup()
    getToasts().forEach(({ id }) => dismissToast(id))
  })

  test('fills the fields with the present values', async () => {
    await renderScreen()

    expect(readProfile()).toEqual(['Jane Doe', '12025550123'])
  })

  test('saves and shows the new name everywhere', async () => {
    const page = await renderScreen()
    page.answer.mockReturnValueOnce(savedAnswer('Janet Doe', '15550100'))

    type('Name', ' Janet Doe ')
    type('Phone', '+1 (555) 01-00')

    const save = screen.getByRole('button', { name: 'Save' })

    fireEvent.click(save)

    await findSaved()

    expect(page.request.mock.calls[1]?.[0]).toEqual({
      input: { name: 'Janet Doe', phone: '15550100' },
    })
    expect(screen.getByRole('status').textContent).toBe('Janet Doe')
    expect(save.isConnected).toBe(true)

    click('Cancel')

    expect(readProfile()).toEqual(['Janet Doe', '15550100'])

    page.leaveAndComeBack()

    expect(readProfile()).toEqual(['Janet Doe', '15550100'])
  })

  test('clears a value by an empty field', async () => {
    const page = await renderScreen()
    page.answer.mockReturnValueOnce(savedAnswer(null, null))

    type('Name', '  ')
    type('Phone', '')

    click('Save')

    await findSaved()

    expect(page.request.mock.calls[1]?.[0]).toEqual({
      input: { name: null, phone: null },
    })

    click('Cancel')

    expect(readProfile()).toEqual(['', ''])
  })

  test('brings the present values back after a cancel', async () => {
    const page = await renderScreen()

    type('Name', 'Janet')
    type('Phone', '1')

    click('Cancel')

    expect(readProfile()).toEqual(['Jane Doe', '12025550123'])

    page.leaveAndComeBack()

    expect(readProfile()).toEqual(['Jane Doe', '12025550123'])
  })

  test('brings them back after a refused submit too', async () => {
    const page = await renderScreen()

    type('Phone', '12a')

    click('Save')

    await screen.findByText('Use up to 20 digits and nothing else.')

    expect(readProfile()).toEqual(['Jane Doe', '12a'])

    click('Cancel')

    expect(readProfile()).toEqual(['Jane Doe', '12025550123'])
    expect(
      screen.queryByText('Use up to 20 digits and nothing else.'),
    ).toBeNull()
    expect(page.answer.mock.calls).toEqual([['CurrentUser']])
  })

  test('says why the profile was not saved and keeps what was typed', async () => {
    const page = await renderScreen()
    page.answer.mockReturnValueOnce(new TypeError('Failed to fetch'))

    type('Name', 'Janet')

    click('Save')

    const alert = await screen.findByRole('alert')

    expect(alert.textContent).toContain('cannot be reached')
    expect(getInput('Name').value).toBe('Janet')
  })

  test('asks for a new email and says where the letter went', async () => {
    const page = await renderScreen()
    page.answer.mockReturnValueOnce({ data: { requestEmailChange: true } })

    type('New email *', ' janet@example.com ')
    type('Current password *', 'qwerty1235')

    click('Change email')

    await findSent('Change email')

    expect(readToasts()).toEqual([
      'We sent a link to janet@example.com. Follow it to confirm the new email.',
    ])

    expect(page.request.mock.calls[1]?.[0]).toEqual({
      input: { email: 'janet@example.com', currentPassword: 'qwerty1235' },
    })
    expect(screen.getByText('Your email is jane@example.com.')).toBeDefined()
    expect(getInput('Current password *').value).toBe('')
  })

  test.each([
    ['currentPassword', 'INVALID', 'The current password is wrong.'],
    ['email', 'INVALID', 'Enter a correct email that is not your present one.'],
    ['email', 'TAKEN', 'An account with this email already exists.'],
  ])('shows %s: %s under its field', async (field, code, message) => {
    const page = await renderScreen()

    page.answer.mockReturnValueOnce({
      errors: [
        {
          message: 'Validation failed',
          extensions: {
            code: 'VALIDATION_FAILED',
            fields: { [field]: code },
          },
        },
      ],
    })

    type('New email *', 'janet@example.com')
    type('Current password *', 'qwerty1235')

    click('Change email')

    expect(await screen.findByText(message)).toBeDefined()
    expect(getInput('New email *').value).toBe('janet@example.com')
  })

  test('keeps each form of the page to itself', async () => {
    const page = await renderScreen()

    type('Name', 'Janet')

    click('Change email')

    await screen.findByText('Enter your email.')

    expect(screen.getByText('Enter your current password.')).toBeDefined()
    expect(getInput('Name').value).toBe('Janet')

    type('New email *', 'janet@example.com')
    click('Cancel')

    expect(getInput('New email *').value).toBe('janet@example.com')
    expect(page.answer.mock.calls).toEqual([['CurrentUser']])
  })
})
