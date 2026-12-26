import { ForgotPasswordForm } from '../forgot-password-form'
import { NarrowAuthPage } from '../narrow-auth-page'

export function ForgotPasswordScreen() {
  return (
    <NarrowAuthPage title="Password recovery">
      <ForgotPasswordForm />
    </NarrowAuthPage>
  )
}
