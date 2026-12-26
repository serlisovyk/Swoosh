import { ApolloClient, ApolloLink, InMemoryCache } from '@apollo/client'
import { jest } from '@jest/globals'
import { map, timer } from 'rxjs'
import { createUnauthorizedLink } from '@/shared/apollo/config/unauthorized-link.config'
import type { ApiAnswer } from '../types'

export function createApiClient() {
  const answer = jest.fn<(operationName: string) => ApiAnswer>()

  const api = new ApolloLink((operation) => {
    const result = answer(operation.operationName ?? '')

    return timer(0).pipe(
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

  return { client, answer }
}
