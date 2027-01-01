import { gql, type DocumentNode } from '@apollo/client'
import { ApolloProvider, useApolloClient } from '@apollo/client/react'
import { afterEach, describe, expect, test } from '@jest/globals'
import { act, cleanup, render, screen } from '@testing-library/react'
import { JANE_ANSWER, REFUSED_ANSWER } from '@/tests/constants'
import { createApiClient } from '@/tests/utils'
import { dismissToast, getToasts } from '@ui/utils'
import { useSession } from '../hooks'
import { SessionProvider } from './session-provider'

const ORDERS_QUERY = gql`
  query Orders {
    orders
  }
`

const ADDRESS_QUERY = gql`
  query Address {
    address
  }
`

function Probe() {
  const { user, isLoading, isGuest, errorMessage, retry } = useSession()
  const client = useApolloClient()

  function read(query: DocumentNode) {
    void client.query({ query, fetchPolicy: 'network-only' }).catch(() => {})
  }

  return (
    <>
      <output>
        {isLoading && 'loading'}
        {isGuest && 'guest'}
        {user && `logged in as ${user.name}`}
        {errorMessage && 'unavailable'}
      </output>
      <button type="button" onClick={() => void retry()}>
        Retry
      </button>
      <button type="button" onClick={() => read(ORDERS_QUERY)}>
        Read orders
      </button>
      <button type="button" onClick={() => read(ADDRESS_QUERY)}>
        Read address
      </button>
    </>
  )
}

function renderSession({ client }: ReturnType<typeof createApiClient>) {
  render(
    <ApolloProvider client={client}>
      <SessionProvider>
        <Probe />
        <Probe />
      </SessionProvider>
    </ApolloProvider>,
  )
}

async function findStatus(text: string) {
  return screen.findAllByText(text, { selector: 'output' })
}

function click(name: string) {
  const [button] = screen.getAllByRole('button', { name })

  act(() => button?.click())
}

function getToastTexts() {
  return getToasts().map(({ text }) => text)
}

describe('SessionProvider', () => {
  afterEach(() => {
    cleanup()
    getToasts().forEach(({ id }) => dismissToast(id))
  })

  test('reads the user once for the whole page', async () => {
    const api = createApiClient()
    api.answer.mockReturnValue(JANE_ANSWER)

    renderSession(api)

    expect(screen.getAllByText('loading')).toHaveLength(2)
    expect(await findStatus('logged in as Jane Doe')).toHaveLength(2)
    expect(api.answer.mock.calls).toEqual([['CurrentUser']])
  })

  test('takes a refusal of "me" for a guest without a message', async () => {
    const api = createApiClient()
    api.answer.mockReturnValue(REFUSED_ANSWER)

    renderSession(api)

    expect(await findStatus('guest')).toHaveLength(2)
    expect(getToasts()).toEqual([])
  })

  test('does not take a person for a guest without the API', async () => {
    const api = createApiClient()
    api.answer.mockReturnValueOnce(new TypeError('Failed to fetch'))
    api.answer.mockReturnValue(JANE_ANSWER)

    renderSession(api)

    expect(await findStatus('unavailable')).toHaveLength(2)

    click('Retry')

    expect(await findStatus('logged in as Jane Doe')).toHaveLength(2)
  })

  test('ends a refused session with one message', async () => {
    const api = createApiClient()
    api.answer.mockReturnValueOnce(JANE_ANSWER)
    api.answer.mockReturnValue(REFUSED_ANSWER)

    renderSession(api)

    await findStatus('logged in as Jane Doe')

    click('Read orders')
    click('Read address')

    expect(await findStatus('guest')).toHaveLength(2)
    expect(getToastTexts()).toEqual(['Your session has ended. Sign in again.'])
    expect(api.client.cache.extract()).toEqual({})
    expect(api.answer.mock.calls).toEqual([
      ['CurrentUser'],
      ['Orders'],
      ['Address'],
      ['CurrentUser'],
    ])
  })

  test('says nothing when a guest is refused', async () => {
    const api = createApiClient()
    api.answer.mockReturnValue(REFUSED_ANSWER)

    renderSession(api)

    await findStatus('guest')

    click('Read orders')

    expect(await findStatus('guest')).toHaveLength(2)
    expect(getToasts()).toEqual([])
    expect(api.answer.mock.calls).toEqual([['CurrentUser'], ['Orders']])
  })
})
