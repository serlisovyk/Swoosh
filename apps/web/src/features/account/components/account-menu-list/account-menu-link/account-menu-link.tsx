'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Icon } from '@swoosh/ui'
import { getMenuCurrent } from '../../../utils'
import type { AccountMenuLinkProps } from '../../../types'

export function AccountMenuLink({
  link,
  className,
  onChoose,
}: AccountMenuLinkProps) {
  const { label, href, icon } = link
  const pathname = usePathname()

  const current = getMenuCurrent(pathname, href)

  return (
    <li>
      <Link
        href={href}
        className={className}
        aria-current={current}
        onClick={onChoose}
      >
        <Icon name={icon} />
        {label}
      </Link>
    </li>
  )
}
