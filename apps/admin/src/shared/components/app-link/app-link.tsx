import { Link } from 'react-router'
import type { AppLinkProps } from '../../types'

export function AppLink({ href, ...linkProps }: AppLinkProps) {
  return <Link {...linkProps} to={href} />
}
