import { jest } from '@jest/globals'
import type { ApiAnswer, ApiCall } from '../types'

interface RequestBody {
  operationName: string
  variables: unknown
}

function isRequestBody(body: unknown): body is RequestBody {
  return typeof body === 'object' && body !== null && 'operationName' in body
}

export function stubApi() {
  const answer =
    jest.fn<
      (
        operationName: string,
        variables: unknown,
      ) => ApiAnswer | Promise<ApiAnswer>
    >()

  const request = jest.fn<(call: ApiCall) => void>()

  jest.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const sent = new Request(input, init)
    const body: unknown = await sent.json()

    if (!isRequestBody(body)) throw new Error('Not a request of GraphQL')

    const { operationName, variables } = body

    request({
      url: sent.url,
      operationName,
      variables,
      headers: Object.fromEntries(sent.headers),
      credentials: sent.credentials,
    })

    const result = await answer(operationName, variables)

    if (result instanceof Error) throw result

    return new Response(JSON.stringify(result), {
      headers: { 'content-type': 'application/json' },
    })
  })

  return { answer, request }
}
