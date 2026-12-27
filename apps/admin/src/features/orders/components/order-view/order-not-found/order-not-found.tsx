import { ButtonLink } from '@swoosh/ui'
import { AppLink, Page } from '@/shared/components'
import { ROUTES } from '@/shared/config'

export function OrderNotFound() {
  return (
    <Page heading="Order not found">
      <p>
        <ButtonLink as={AppLink} href={ROUTES.ORDERS} variant="outline">
          Go to orders
        </ButtonLink>
      </p>
    </Page>
  )
}
