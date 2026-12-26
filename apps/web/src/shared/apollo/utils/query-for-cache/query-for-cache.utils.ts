import { cacheLife } from 'next/cache'
import type { ApolloClient, OperationVariables } from '@apollo/client'
import { query } from '../../config/server-client.config'

export async function queryForCache<Data, Variables extends OperationVariables>(
  options: ApolloClient.QueryOptions<Data, Variables>,
) {
  try {
    return await query(options)
  } catch (error) {
    cacheLife({ revalidate: 0 })

    throw error
  }
}
