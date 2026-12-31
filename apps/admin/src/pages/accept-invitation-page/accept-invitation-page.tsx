import { AcceptInvitationForm } from '@/features/auth'
import { Screen } from '@/shared/components'

export function AcceptInvitationPage() {
  return (
    <Screen heading="Set your password">
      <AcceptInvitationForm />
    </Screen>
  )
}
