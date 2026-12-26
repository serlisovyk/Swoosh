import { useEffect, useRef } from 'react'
import { useApolloClient } from '@apollo/client/react'
import { CartDocument } from '@/shared/graphql/generated'
import { useSession } from '@/shared/session'
import { GUEST_ID } from '../constants'

export function useCartRefreshOnUserChange() {
  const { user, isLoading } = useSession()
  const client = useApolloClient()
  const knownVisitorId = useRef<string>(undefined)

  const visitorId = user?.id ?? GUEST_ID

  useEffect(() => {
    if (isLoading) return

    const previousVisitorId = knownVisitorId.current
    knownVisitorId.current = visitorId

    if (!previousVisitorId || previousVisitorId === visitorId) return

    void client.refetchQueries({ include: [CartDocument] }).catch(() => {})
  }, [client, isLoading, visitorId])
}
