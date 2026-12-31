import { ButtonLink } from '@swoosh/ui'
import { AppLink } from '@/shared/components'
import { ROUTES } from '@/shared/config'

export function InvitationDone() {
  return (
    <>
      <output>Your password is set.</output>
      <ButtonLink as={AppLink} href={ROUTES.SIGN_IN} icon="arrow-right">
        Sign in
      </ButtonLink>
    </>
  )
}
