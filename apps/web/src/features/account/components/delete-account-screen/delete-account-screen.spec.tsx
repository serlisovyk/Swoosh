import { Activity } from 'react'
import { ApolloProvider } from '@apollo/client/react'
import { afterEach, beforeAll, describe, expect, test } from '@jest/globals'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { SessionProvider } from '@/shared/session/providers'
import { JANE_ANSWER, REFUSED_ANSWER } from '@/tests/constants'
import {
  createApiClient,
  installDialogStubs,
  mockRouterReplace,
} from '@/tests/utils'
import { dismissToast, getToasts } from '@ui/utils'

const replace = mockRouterReplace()

const { AccountLayout } = await import('../account-layout')

const { DeleteAccountScreen } = await import('./delete-account-screen')

async function renderPage() {
  window.history.replaceState(null, '', '/account/delete')

  const api = createApiClient()
  api.answer.mockReturnValueOnce(JANE_ANSWER)

  const page = (mode: 'visible' | 'hidden') => (
    <ApolloProvider client={api.client}>
      <SessionProvider>
        <Activity mode={mode}>
          <AccountLayout>
            <DeleteAccountScreen />
          </AccountLayout>
        </Activity>
      </SessionProvider>
    </ApolloProvider>
  )

  const { rerender } = render(page('visible'))

  await screen.findByLabelText('Current password *')

  const leave = () => rerender(page('hidden'))
  const goBack = () => rerender(page('visible'))

  return { ...api, leave, goBack }
}

function getPassword() {
  return screen.getByLabelText<HTMLInputElement>('Current password *')
}

function queryWindow() {
  return screen.queryByRole('dialog', { name: 'Delete the account?' })
}

async function askToDelete() {
  fireEvent.change(getPassword(), { target: { value: 'qwerty1235' } })
  fireEvent.click(screen.getByRole('button', { name: 'Delete account' }))

  return screen.findByRole('dialog', { name: 'Delete the account?' })
}

async function confirmDeletion() {
  const dialog = await askToDelete()

  fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))
}

describe('DeleteAccountScreen', () => {
  beforeAll(installDialogStubs)

  afterEach(() => {
    cleanup()
    replace.mockClear()
    getToasts().forEach(({ id }) => dismissToast(id))
  })

  test('sends nothing before the confirmation', async () => {
    const { answer } = await renderPage()

    await askToDelete()

    expect(answer.mock.calls).toEqual([['CurrentUser']])
  })

  test('sends nothing when the account is kept', async () => {
    const { answer } = await renderPage()

    const dialog = await askToDelete()

    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Keep account' }),
    )

    await waitFor(() => expect(getPassword().value).toBe(''))

    expect(queryWindow()).toBeNull()
    expect(answer.mock.calls).toEqual([['CurrentUser']])
  })

  test('shows a wrong password under its field', async () => {
    const { answer, request } = await renderPage()

    answer.mockReturnValue({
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

    await confirmDeletion()

    await screen.findByText('The current password is wrong.')

    expect(getPassword().getAttribute('aria-invalid')).toBe('true')
    expect(request.mock.calls[1]?.[0]).toEqual({
      input: { currentPassword: 'qwerty1235' },
    })
    expect(replace).not.toHaveBeenCalled()
  })

  test('tells the last administrator why the account stays', async () => {
    const { answer } = await renderPage()

    answer.mockReturnValue({
      errors: [
        {
          message: 'The last administrator keeps the account',
          extensions: { code: 'CONFLICT' },
        },
      ],
    })

    await confirmDeletion()

    const alert = await screen.findByRole('alert')

    expect(alert.textContent).toBe(
      'You are the only administrator, so this account cannot be deleted.',
    )
    expect(replace).not.toHaveBeenCalled()
  })

  test('leads home and forgets the person once the page is left', async () => {
    const { answer, client, leave, goBack } = await renderPage()

    answer.mockReturnValueOnce({ data: { deleteAccount: true } })
    answer.mockReturnValue(REFUSED_ANSWER)

    await confirmDeletion()

    await waitFor(() => expect(replace.mock.calls).toEqual([['/']]))

    expect(getToasts().map(({ text }) => text)).toEqual([
      'Your account is deleted.',
    ])

    leave()

    await waitFor(() => expect(client.cache.extract()).toEqual({}))

    goBack()

    await waitFor(() =>
      expect(replace.mock.calls).toEqual([
        ['/'],
        ['/sign-in?returnTo=%2Faccount%2Fdelete'],
      ]),
    )

    expect(screen.queryByLabelText('Current password *')).toBeNull()
  })
})
