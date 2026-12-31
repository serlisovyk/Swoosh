import { Button, ButtonLink } from '@swoosh/ui'
import { AppLink } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import { useIsGuest } from '@/shared/session'
import { GUEST_REASON_ID } from '../../constants'

export function CreateButton() {
  const isGuest = useIsGuest()

  if (!isGuest) {
    return (
      <ButtonLink as={AppLink} href={ROUTES.NEW_ARTICLE} icon="plus">
        New article
      </ButtonLink>
    )
  }

  return (
    <Button icon="plus" disabled aria-describedby={GUEST_REASON_ID}>
      New article
    </Button>
  )
}
