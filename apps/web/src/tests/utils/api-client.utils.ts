import { ApolloClient, ApolloLink, InMemoryCache } from '@apollo/client'
import { jest } from '@jest/globals'
import { map, timer } from 'rxjs'
import { createUnauthorizedLink } from '@/shared/apollo/config/unauthorized-link.config'
import type { ApiAnswer } from '../types'

export function createApiClient() {
  const answer = jest.fn<(operationName: string) => ApiAnswer>()

  const request = jest.fn<(variables: unknown, headers: unknown) => void>()

  const delay = jest.fn<() => number | undefined>()

  const api = new ApolloLink((operation) => {
    request(operation.variables, operation.getContext().headers)

    const result = answer(operation.operationName ?? '')

    return timer(delay() ?? 0).pipe(
      map(() => {
        if (result instanceof Error) throw result

        return result
      }),
    )
  })

  const client = new ApolloClient({
    cache: new InMemoryCache(),
    link: ApolloLink.from([createUnauthorizedLink(), api]),
  })

  return { client, answer, delay, request }
}
