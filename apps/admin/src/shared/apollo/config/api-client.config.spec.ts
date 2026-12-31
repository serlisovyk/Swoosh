import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { waitFor } from '@testing-library/react'
import { toast } from '@swoosh/ui'
import {
  AdminOrdersDocument,
  CurrentUserDocument,
} from '@/shared/graphql/generated'
import { createRefusal, createUserAnswer, stubApi } from '@/tests/utils'
import { createApiClient } from './api-client.config'

function createClient() {
  const api = stubApi()
  const changeSession = jest.fn()
  const showError = jest.spyOn(toast, 'error')
  const client = createApiClient('http://localhost:4100', changeSession)

  function ask() {
    return client.query({
      query: CurrentUserDocument,
      fetchPolicy: 'network-only',
    })
  }

  function askForOrders() {
    return client.query({
      query: AdminOrdersDocument,
      variables: { input: {} },
      fetchPolicy: 'network-only',
    })
  }

  return { api, client, changeSession, showError, ask, askForOrders }
}

async function createRefusedClient(role: string, freshRole: string) {
  const parts = createClient()

  parts.api.answer.mockReturnValue(createUserAnswer(role))

  await parts.ask()

  parts.api.answer.mockImplementation((operationName) => {
    if (operationName === 'CurrentUser') return createUserAnswer(freshRole)

    return createRefusal('FORBIDDEN')
  })

  function countRereads() {
    const names = parts.api.request.mock.calls.map(
      ([call]) => call.operationName,
    )

    return names.filter((name) => name === 'CurrentUser').length - 1
  }

  return { ...parts, countRereads }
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
    const { api, client, changeSession, showError, ask } = createClient()
    api.answer.mockReturnValue(createUserAnswer('ADMIN'))

    await ask()

    api.answer.mockReturnValue(createRefusal('UNAUTHORIZED'))

    await expect(ask()).rejects.toThrow('Refused')

    await waitFor(() => expect(changeSession).toHaveBeenCalledTimes(1))

    expect(showError).toHaveBeenCalledWith(
      'Your session has ended. Sign in again.',
    )
    expect(showError).toHaveBeenCalledTimes(1)
    expect(client.readQuery({ query: CurrentUserDocument })).toBeNull()
  })

  test('says nothing to a person who was not signed in', async () => {
    const { api, changeSession, showError, ask } = createClient()
    api.answer.mockReturnValue(createRefusal('UNAUTHORIZED'))

    await expect(ask()).rejects.toThrow('Refused')

    expect(showError).not.toHaveBeenCalled()
    expect(changeSession).not.toHaveBeenCalled()
  })

  test('opens the panel anew when a refused person has another role', async () => {
    const { client, changeSession, showError, askForOrders, countRereads } =
      await createRefusedClient('ADMIN', 'MANAGER')

    await expect(askForOrders()).rejects.toThrow('Refused')

    await waitFor(() => expect(changeSession).toHaveBeenCalledTimes(1))

    expect(countRereads()).toBe(1)
    expect(client.readQuery({ query: CurrentUserDocument })).toBeNull()
    expect(showError).not.toHaveBeenCalled()
  })

  test('asks once who this is after several refusals at once', async () => {
    const { changeSession, askForOrders, countRereads } =
      await createRefusedClient('MANAGER', 'USER')

    await Promise.all([
      expect(askForOrders()).rejects.toThrow('Refused'),
      expect(askForOrders()).rejects.toThrow('Refused'),
    ])

    await waitFor(() => expect(changeSession).toHaveBeenCalled())

    expect(countRereads()).toBe(1)
    expect(changeSession).toHaveBeenCalledTimes(1)
  })

  test('keeps the panel of a person with the same role', async () => {
    const { client, changeSession, askForOrders, countRereads } =
      await createRefusedClient('MANAGER', 'MANAGER')

    await expect(askForOrders()).rejects.toThrow('Refused')

    await waitFor(() => expect(countRereads()).toBe(1))

    await expect(askForOrders()).rejects.toThrow('Refused')

    await waitFor(() => expect(countRereads()).toBe(2))

    expect(changeSession).not.toHaveBeenCalled()
    expect(client.readQuery({ query: CurrentUserDocument })).not.toBeNull()
  })

  test.each(['CAPTCHA_FAILED', 'NOT_FOUND'])(
    'asks nothing after %s',
    async (code) => {
      const { api, askForOrders, countRereads } = await createRefusedClient(
        'MANAGER',
        'USER',
      )
      api.answer.mockReturnValue(createRefusal(code))

      await expect(askForOrders()).rejects.toThrow('Refused')

      expect(countRereads()).toBe(0)
    },
  )

  test('asks nothing about a person who was not signed in', async () => {
    const { api, changeSession, askForOrders } = createClient()
    api.answer.mockReturnValue(createRefusal('FORBIDDEN'))

    await expect(askForOrders()).rejects.toThrow('Refused')

    expect(api.request).toHaveBeenCalledTimes(1)
    expect(changeSession).not.toHaveBeenCalled()
  })
})
