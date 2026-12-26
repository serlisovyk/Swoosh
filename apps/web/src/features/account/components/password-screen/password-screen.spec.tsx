import { ApolloProvider } from '@apollo/client/react'
import { afterEach, describe, expect, test } from '@jest/globals'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { createApiClient } from '@/tests/utils'
import { dismissToast, getToasts } from '@ui/utils'
import { PasswordScreen } from './password-screen'

const LABELS = ['Current password *', 'New password *', 'New password again *']

function renderScreen() {
  const api = createApiClient()

  render(
    <ApolloProvider client={api.client}>
      <PasswordScreen />
    </ApolloProvider>,
  )

  return api
}

function getInput(label: string) {
  return screen.getByLabelText<HTMLInputElement>(label)
}

function type(label: string, value: string) {
  fireEvent.change(getInput(label), { target: { value } })
}

function fillForm(repeatPassword = 'qwerty5678') {
  type('Current password *', 'qwerty1235')
  type('New password *', 'qwerty5678')
  type('New password again *', repeatPassword)
}

function submit() {
  fireEvent.click(screen.getByRole('button', { name: 'Change password' }))
}

function readFields() {
  return LABELS.map((label) => getInput(label).value)
}

describe('PasswordScreen', () => {
  afterEach(() => {
    cleanup()
    getToasts().forEach(({ id }) => dismissToast(id))
  })

  test('changes the password, says what ended and empties the form', async () => {
    const api = renderScreen()
    api.answer.mockReturnValue({ data: { changePassword: true } })

    fillForm()

    submit()

    await waitFor(() => expect(readFields()).toEqual(['', '', '']))

    expect(getToasts().map(({ text }) => text)).toEqual([
      'Your password is changed. You are signed out on other devices.',
    ])
    expect(api.request.mock.calls[0]?.[0]).toEqual({
      input: { currentPassword: 'qwerty1235', password: 'qwerty5678' },
    })
  })

  test('shows a wrong current password under its field', async () => {
    const api = renderScreen()

    api.answer.mockReturnValue({
      errors: [
        {
          message: 'Validation failed',
          extensions: {
            code: 'VALIDATION_FAILED',
            fields: { currentPassword: 'INVALID' },
          },
        },
      ],
    })

    fillForm()

    submit()

    await screen.findByText('The current password is wrong.')

    await waitFor(() =>
      expect(document.activeElement).toBe(getInput('Current password *')),
    )

    expect(getInput('Current password *').getAttribute('aria-invalid')).toBe(
      'true',
    )
    expect(getInput('New password *').getAttribute('aria-invalid')).toBeNull()
    expect(readFields()).toEqual(['', '', ''])
    expect(getToasts()).toEqual([])
  })

  test('checks the new password before the request', async () => {
    const api = renderScreen()

    fillForm('qwerty0000')

    submit()

    await screen.findByText('The passwords do not match.')

    expect(api.answer).not.toHaveBeenCalled()
  })
})
