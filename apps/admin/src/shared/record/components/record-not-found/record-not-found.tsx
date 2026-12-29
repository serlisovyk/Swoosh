import { ButtonLink } from '@swoosh/ui'
import { AppLink, Page } from '@/shared/components'
import type { RecordNotFoundProps } from '../../types'

export function RecordNotFound({
  heading,
  href,
  linkLabel,
}: RecordNotFoundProps) {
  return (
    <Page heading={heading}>
      <p>
        <ButtonLink as={AppLink} href={href} variant="outline">
          {linkLabel}
        </ButtonLink>
      </p>
    </Page>
  )
}
