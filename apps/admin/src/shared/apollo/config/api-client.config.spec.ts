import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { waitFor } from '@testing-library/react'
import { toast } from '@swoosh/ui'
import { CurrentUserDocument } from '@/shared/graphql/generated'
import { createRefusal, createUserAnswer, stubApi } from '@/tests/utils'
import { createApiClient } from './api-client.config'

function createClient() {
  const api = stubApi()
  const endSession = jest.fn()
  const showError = jest.spyOn(toast, 'error')
  const client = createApiClient('http://localhost:4100', endSession)

  function ask() {
    return client.query({
      query: CurrentUserDocument,
      fetchPolicy: 'network-only',
    })
  }

  return { api, client, endSession, showError, ask }
}

describe('createApiClient', () => {
  afterEach(() => void jest.restoreAllMocks())

  test('asks the API with the cookie of the session', async () => {
    const { api, ask } = createClient()
    api.answer.mockReturnValue(createUserAnswer('ADMIN'))

    await ask()

    expect(api.request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: 'http://localhost:4100/graphql',
        credentials: 'include',
      }),
    )
  })

  test('empties the cache and tells once that the session ended', async () => {
    const { api, client, endSession, showError, ask } = createClient()
    api.answer.mockReturnValue(createUserAnswer('ADMIN'))

    await ask()

    api.answer.mockReturnValue(createRefusal('UNAUTHORIZED'))

    await expect(ask()).rejects.toThrow('Refused')

    await waitFor(() => expect(endSession).toHaveBeenCalledTimes(1))

    expect(showError).toHaveBeenCalledWith(
      'Your session has ended. Sign in again.',
    )
    expect(showError).toHaveBeenCalledTimes(1)
    expect(client.readQuery({ query: CurrentUserDocument })).toBeNull()
  })

  test('says nothing to a person who was not signed in', async () => {
    const { api, endSession, showError, ask } = createClient()
    api.answer.mockReturnValue(createRefusal('UNAUTHORIZED'))

    await expect(ask()).rejects.toThrow('Refused')

    expect(showError).not.toHaveBeenCalled()
    expect(endSession).not.toHaveBeenCalled()
  })
})
