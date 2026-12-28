import type { ApolloClient } from '@apollo/client'
import { replace } from 'react-router'
import { CurrentUserDocument } from '@/shared/graphql/generated'
import { isGuestViewChosen, readReturnAddress } from '../../utils'

export async function loadSignIn(
  client: ApolloClient,
  request: Request,
): Promise<Response | null> {
  const { searchParams } = new URL(request.url)

  const returnAddress = readReturnAddress(searchParams)

  if (isGuestViewChosen()) return replace(returnAddress)

  try {
    await client.query({ query: CurrentUserDocument })
  } catch {
    return null
  }

  return replace(returnAddress)
}
