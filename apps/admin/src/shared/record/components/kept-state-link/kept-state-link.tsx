import { useLocation } from 'react-router'
import { AppLink } from '@/shared/components'
import type { AppLinkProps } from '@/shared/types'

export function KeptStateLink({ href, ...linkProps }: AppLinkProps) {
  const location = useLocation()

  const state: unknown = location.state

  return <AppLink {...linkProps} href={href} state={state} />
}
