import Link from 'next/link'
import type { ComponentProps } from 'react'
import { EXTERNAL_ADDRESS_PATTERN, NEW_TAB } from '../../../constants'

export function ArticleLink({ href, children }: ComponentProps<'a'>) {
  if (!href) return <span>{children}</span>

  const isExternal = EXTERNAL_ADDRESS_PATTERN.test(href)

  return (
    <Link href={href} {...(isExternal && NEW_TAB)}>
      {children}
    </Link>
  )
}
