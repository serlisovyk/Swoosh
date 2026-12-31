import { isInnerAddress } from '@swoosh/shared'
import type { MarkdownLink } from '@swoosh/ui'
import { AppLink, SiteLink } from '@/shared/components'

export function PreviewLink({ href, children }: MarkdownLink) {
  if (isInnerAddress(href)) {
    return <SiteLink path={href}>{children}</SiteLink>
  }

  return (
    <AppLink href={href} target="_blank" rel="noreferrer">
      {children}
    </AppLink>
  )
}
