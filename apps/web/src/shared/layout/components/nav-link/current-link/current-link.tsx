'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { getAriaCurrent } from '../../../utils'
import type { NavLinkProps } from '../../../types'

export function CurrentLink(props: NavLinkProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const category = searchParams.get('category')
  const current = getAriaCurrent(pathname, category, props.href)

  return <Link {...props} aria-current={current} />
}
