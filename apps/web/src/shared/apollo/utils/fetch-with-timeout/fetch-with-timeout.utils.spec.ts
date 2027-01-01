import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { fetchWithTimeout } from './fetch-with-timeout.utils'

afterEach(() => void jest.restoreAllMocks())

describe('fetchWithTimeout', () => {
  test('sends the request past the cache of Next, giving up in 10 seconds', async () => {
    const signal = AbortSignal.abort()
    const timeout = jest.spyOn(AbortSignal, 'timeout').mockReturnValue(signal)

    const send = jest
      .spyOn(globalThis, 'fetch')
      .mockImplementation(jest.fn<typeof fetch>())

    await fetchWithTimeout('http://api/graphql', { method: 'POST' })

    expect(timeout).toHaveBeenCalledWith(10_000)
    expect(send).toHaveBeenCalledWith('http://api/graphql', {
      method: 'POST',
      cache: 'no-store',
      signal,
    })
  })
})
