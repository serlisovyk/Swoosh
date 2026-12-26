import Link from 'next/link'
import { Suspense } from 'react'
import type { NavLinkProps } from '../../types'
import { CurrentLink } from './current-link'
import styles from '../../styles/nav-link.module.css'

export function NavLink({
  className = styles.navLink,
  ...props
}: NavLinkProps) {
  return (
    <Suspense fallback={<Link {...props} className={className} />}>
      <CurrentLink {...props} className={className} />
    </Suspense>
  )
}
