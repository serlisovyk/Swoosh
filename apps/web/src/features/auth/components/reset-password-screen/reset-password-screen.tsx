import { NarrowAuthPage } from '../narrow-auth-page'
import { ResetPasswordForm } from '../reset-password-form'

export function ResetPasswordScreen() {
  return (
    <NarrowAuthPage title="New password">
      <ResetPasswordForm />
    </NarrowAuthPage>
  )
}
