import { ButtonLink } from '@swoosh/ui'
import { AppLink, Page } from '@/shared/components'
import { ROUTES } from '@/shared/config'

export function NotFoundPage() {
  return (
    <Page heading="Page not found">
      <p>
        <ButtonLink as={AppLink} href={ROUTES.HOME} variant="outline">
          Go to the start
        </ButtonLink>
      </p>
    </Page>
  )
}
