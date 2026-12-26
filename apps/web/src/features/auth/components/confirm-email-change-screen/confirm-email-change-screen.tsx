import { ConfirmEmailChange } from '../confirm-email-change'
import { NarrowAuthPage } from '../narrow-auth-page'

export function ConfirmEmailChangeScreen() {
  return (
    <NarrowAuthPage title="Change of email">
      <ConfirmEmailChange />
    </NarrowAuthPage>
  )
}
