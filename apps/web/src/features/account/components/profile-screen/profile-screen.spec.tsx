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
import { SessionProvider, useSession } from '@/shared/session'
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
  await findSent('Save')

  expect(readToasts()).toEqual(['Your profile is saved.'])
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

    click('Save')

    await findSaved()

    expect(page.request.mock.calls[1]?.[0]).toEqual({
      input: { name: 'Janet Doe', phone: '15550100' },
    })
    expect(screen.getByRole('status').textContent).toBe('Janet Doe')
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
})
