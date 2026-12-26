import { ApolloProvider } from '@apollo/client/react'
import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import type { Session } from '@/shared/session/types'
import { JANE, LOGGED_IN } from '@/tests/constants'
import {
  createApiClient,
  createSessionWrapper,
  mockRouterReplace,
} from '@/tests/utils'

mockRouterReplace()

const { AccountScreen } = await import('./account-screen')

function renderScreen(user: NonNullable<Session['user']>) {
  const { client } = createApiClient()
  const Session = createSessionWrapper({ ...LOGGED_IN, user })

  render(
    <ApolloProvider client={client}>
      <AccountScreen />
    </ApolloProvider>,
    { wrapper: Session },
  )
}

describe('AccountScreen', () => {
  test.each([
    ['Jane Doe', 'Welcome, Jane Doe!'],
    [null, 'Welcome!'],
  ])('greets a person with the name %j', (name, greeting) => {
    renderScreen({ ...JANE, name })

    const heading = screen.getByRole('heading', { level: 2 })

    expect(heading.textContent).toBe(greeting)
  })

  test.each([
    ['an unconfirmed', null, true],
    ['a confirmed', '2026-01-01T00:00:00.000Z', false],
  ])('reminds of %s email or not', (_email, emailConfirmedAt, isShown) => {
    renderScreen({ ...JANE, emailConfirmedAt })

    const button = screen.queryByRole('button', {
      name: 'Send the letter again',
    })

    expect(Boolean(button)).toBe(isShown)
  })
})
