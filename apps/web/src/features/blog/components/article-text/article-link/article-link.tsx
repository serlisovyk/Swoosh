import Link from 'next/link'
import type { MarkdownLink } from '@swoosh/ui'
import { EXTERNAL_ADDRESS_PATTERN, NEW_TAB } from '../../../constants'

export function ArticleLink({ href, children }: MarkdownLink) {
  const isExternal = EXTERNAL_ADDRESS_PATTERN.test(href)

  return (
    <Link href={href} {...(isExternal && NEW_TAB)}>
      {children}
    </Link>
  )
}
