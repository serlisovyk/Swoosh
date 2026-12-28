import { GuestViewButton, LoginForm } from '@/features/auth'
import { Screen } from '@/shared/components'

export function SignInPage() {
  return (
    <Screen heading="Sign in">
      <LoginForm />
      <GuestViewButton />
    </Screen>
  )
}
