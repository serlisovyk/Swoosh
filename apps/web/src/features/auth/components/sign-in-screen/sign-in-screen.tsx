import { ROUTES } from '@/shared/config'
import { AuthPage } from '../auth-page'
import { AuthSwitch } from '../auth-switch'
import { GuestPanel } from '../guest-panel'
import { LoginForm } from '../login-form'

export function SignInScreen() {
  return (
    <AuthPage title="Sign in">
      <GuestPanel>
        <LoginForm />
        <AuthSwitch
          path={ROUTES.REGISTER}
          title="No account yet?"
          linkText="Register"
        >
          <p>
            <strong>With an account</strong> you can follow your order and look
            back at what you bought. Fill in a few fields and it is yours.
          </p>
          <p>
            We only ask for what makes your next purchase quicker and easier.
          </p>
        </AuthSwitch>
      </GuestPanel>
    </AuthPage>
  )
}
