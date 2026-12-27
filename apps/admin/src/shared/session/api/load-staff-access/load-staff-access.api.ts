import type { ApolloClient } from '@apollo/client'
import { replace } from 'react-router'
import { API_FAILURE_CODE, createApiFailure } from '@swoosh/shared'
import { toApiFailure } from '@/shared/apollo'
import { CurrentUserDocument } from '@/shared/graphql/generated'
import { getSignInAddress } from '../../utils'
import type { StaffAccess } from '../../types'

export async function loadStaffAccess(
  client: ApolloClient,
  request: Request,
): Promise<StaffAccess | Response> {
  try {
    const { data } = await client.query({ query: CurrentUserDocument })

    const user = data?.me

    if (user) return { user }

    await client.clearStore()

    return { failure: createApiFailure(API_FAILURE_CODE.UNAVAILABLE) }
  } catch (error) {
    const { code } = toApiFailure(error)

    if (code !== API_FAILURE_CODE.UNAUTHORIZED) {
      return { failure: createApiFailure(API_FAILURE_CODE.UNAVAILABLE) }
    }

    const { pathname, search } = new URL(request.url)

    return replace(getSignInAddress(`${pathname}${search}`))
  }
}
