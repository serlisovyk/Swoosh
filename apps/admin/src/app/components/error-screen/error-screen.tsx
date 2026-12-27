import { Button } from '@swoosh/ui'
import { Screen } from '@/shared/components'

export function ErrorScreen() {
  return (
    <Screen heading="Something went wrong">
      <Button onClick={() => window.location.reload()}>Reload the page</Button>
    </Screen>
  )
}
