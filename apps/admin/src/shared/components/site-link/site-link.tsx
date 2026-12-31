import { readEnv } from '../../config'
import type { SiteLinkProps } from '../../types'
import { AppLink } from '../app-link'

export function SiteLink({ path, ...linkProps }: SiteLinkProps) {
  const { webUrl } = readEnv()

  return (
    <AppLink
      {...linkProps}
      href={`${webUrl}${path}`}
      target="_blank"
      rel="noreferrer"
    />
  )
}
