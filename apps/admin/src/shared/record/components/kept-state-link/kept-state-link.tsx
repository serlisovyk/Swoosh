import { Link, useLocation } from 'react-router'
import type { AppLinkProps } from '@/shared/types'

export function KeptStateLink({ href, ...linkProps }: AppLinkProps) {
  const location = useLocation()

  const state: unknown = location.state

  return <Link {...linkProps} to={href} state={state} />
}
