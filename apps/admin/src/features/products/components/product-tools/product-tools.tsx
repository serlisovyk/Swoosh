import { Button, ButtonLink } from '@swoosh/ui'
import { AppLink } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import { useIsGuest } from '@/shared/session'
import { GUEST_REASON_ID } from '../../constants'
import type { ProductToolsProps } from '../../types'

export function ProductTools({ productId }: ProductToolsProps) {
  const isGuest = useIsGuest()

  return (
    <>
      {isGuest && (
        <Button variant="outline" disabled aria-describedby={GUEST_REASON_ID}>
          Duplicate
        </Button>
      )}
      {!isGuest && (
        <ButtonLink
          as={AppLink}
          href={ROUTES.PRODUCT_COPY(productId)}
          variant="outline"
        >
          Duplicate
        </ButtonLink>
      )}
    </>
  )
}
