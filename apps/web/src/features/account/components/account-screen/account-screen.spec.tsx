import { ApolloProvider } from '@apollo/client/react'
import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { JANE, LOGGED_IN } from '@/tests/constants'
import {
  createApiClient,
  createSessionWrapper,
  mockRouterReplace,
} from '@/tests/utils'

mockRouterReplace()

const { AccountScreen } = await import('./account-screen')

describe('AccountScreen', () => {
  test.each([
    ['Jane Doe', 'Welcome, Jane Doe!'],
    [null, 'Welcome!'],
  ])('greets a person with the name %j', (name, greeting) => {
    const session = { ...LOGGED_IN, user: { ...JANE, name } }

    const { client } = createApiClient()
    const Session = createSessionWrapper(session)

    render(
      <ApolloProvider client={client}>
        <AccountScreen />
      </ApolloProvider>,
      { wrapper: Session },
    )

    const heading = screen.getByRole('heading', { level: 2 })

    expect(heading.textContent).toBe(greeting)
  })
})
