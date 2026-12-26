import { afterEach, describe, expect, test } from '@jest/globals'
import { cleanup, renderHook, waitFor } from '@testing-library/react'
import { NO_ADDRESS_ANSWER } from '@/tests/constants'
import { createApiClient, createSessionWrapper } from '@/tests/utils'
import { useMyAddressQuery } from './use-my-address-query'

describe('useMyAddressQuery', () => {
  afterEach(cleanup)

  test('asks for the address once the buyer is known', async () => {
    const api = createApiClient()
    api.answer.mockReturnValueOnce(NO_ADDRESS_ANSWER)

    const { result, rerender } = renderHook(useMyAddressQuery, {
      initialProps: false,
      wrapper: createSessionWrapper(undefined, api),
    })

    expect(api.request).not.toHaveBeenCalled()

    rerender(true)

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(api.request).toHaveBeenCalledTimes(1)
  })
})
