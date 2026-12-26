'use client'

import { Icon } from '@swoosh/ui'
import { useAccountLink } from '../../hooks'
import type { AccountLinkProps } from '../../types'
import { NavLink } from '../nav-link'

export function AccountTextLink({ className }: AccountLinkProps) {
  const { label, href } = useAccountLink()

  return (
    <NavLink href={href} className={className}>
      <Icon name="user" />
      {label}
    </NavLink>
  )
}
