import { ConfirmEmail } from '../confirm-email'
import { NarrowAuthPage } from '../narrow-auth-page'

export function ConfirmEmailScreen() {
  return (
    <NarrowAuthPage title="Email confirmation">
      <ConfirmEmail />
    </NarrowAuthPage>
  )
}
