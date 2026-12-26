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
import { EmailNotice } from './email-notice'

function renderNotice() {
  const api = createApiClient()

  render(
    <ApolloProvider client={api.client}>
      <EmailNotice />
    </ApolloProvider>,
  )

  return api
}

function send() {
  const button = screen.getByRole('button', { name: 'Send the letter again' })

  fireEvent.click(button)
}

function readToasts() {
  return getToasts().map(({ type, text }) => [type, text])
}

describe('EmailNotice', () => {
  afterEach(() => {
    cleanup()
    getToasts().forEach(({ id }) => dismissToast(id))
  })

  test('asks for the letter again and says that it left', async () => {
    const { answer } = renderNotice()
    answer.mockReturnValue({ data: { requestEmailConfirmation: true } })

    send()

    await waitFor(() =>
      expect(readToasts()).toEqual([
        ['success', 'We sent the letter. Open the link in it to confirm.'],
      ]),
    )

    expect(answer.mock.calls).toEqual([['RequestEmailConfirmation']])
  })

  test('says why the letter was not sent', async () => {
    const { answer } = renderNotice()

    answer.mockReturnValue({
      errors: [
        {
          message: 'Too many requests',
          extensions: { code: 'TOO_MANY_REQUESTS' },
        },
      ],
    })

    send()

    await waitFor(() =>
      expect(readToasts()).toEqual([
        ['error', 'Too many requests. Try again a little later.'],
      ]),
    )
  })
})
