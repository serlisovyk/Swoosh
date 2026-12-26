'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { getAriaCurrent } from '../../utils/aria-current.utils'
import type { NavLinkProps } from '../../types'

export function CurrentLink(props: NavLinkProps) {
  const pathname = usePathname()

  const current = getAriaCurrent(pathname, props.href)

  return <Link {...props} aria-current={current} />
}
