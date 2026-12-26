import { ROUTES } from '@/shared/config'
import { AuthPage } from '../auth-page'
import { AuthSwitch } from '../auth-switch'
import { GuestPanel } from '../guest-panel'
import { RegisterForm } from '../register-form'

export function RegisterScreen() {
  return (
    <AuthPage title="Registration">
      <GuestPanel>
        <RegisterForm />
        <AuthSwitch
          path={ROUTES.SIGN_IN}
          title="Already have an account?"
          linkText="Sign in"
        >
          <p>
            Go to <strong>sign in</strong> if you have registered here before.
          </p>
        </AuthSwitch>
      </GuestPanel>
    </AuthPage>
  )
}
