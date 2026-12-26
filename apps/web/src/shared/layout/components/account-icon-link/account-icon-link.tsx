'use client'

import { IconButtonLink } from '@swoosh/ui'
import { useAccountLink } from '../../hooks'
import type { AccountLinkProps } from '../../types'
import { NavLink } from '../nav-link'

export function AccountIconLink({ className }: AccountLinkProps) {
  const { href } = useAccountLink()

  return (
    <IconButtonLink
      as={NavLink}
      href={href}
      icon="user"
      aria-label="Account"
      className={className}
    />
  )
}
