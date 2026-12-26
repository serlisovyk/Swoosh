'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Icon } from '@swoosh/ui'
import type { AccountMenuLinkProps } from '../../../types'

export function AccountMenuLink({
  link,
  className,
  onChoose,
}: AccountMenuLinkProps) {
  const { label, href, icon } = link
  const pathname = usePathname()

  return (
    <li>
      <Link
        href={href}
        className={className}
        aria-current={pathname === href ? 'page' : undefined}
        onClick={onChoose}
      >
        <Icon name={icon} />
        {label}
      </Link>
    </li>
  )
}
