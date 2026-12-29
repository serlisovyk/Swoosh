import { useApolloClient } from '@apollo/client/react'
import { useLocation } from 'react-router'

export function useReloadOpenPage() {
  const client = useApolloClient()
  const { pathname, search } = useLocation()

  async function reloadOpenPage(path: string) {
    if (path !== `${pathname}${search}`) return

    await client.refetchQueries({ include: 'active' }).catch(() => {})
  }

  return { reloadOpenPage }
}
