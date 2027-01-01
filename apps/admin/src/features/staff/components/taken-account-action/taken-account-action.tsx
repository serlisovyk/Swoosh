import { Button } from '@swoosh/ui'
import type { TakenAccountActionProps } from '../../types'

export function TakenAccountAction({
  email,
  role,
  takenEmail,
  isSearching,
  onChangeRole,
}: TakenAccountActionProps) {
  if (email !== takenEmail) return

  return (
    <Button
      variant="outline"
      isLoading={isSearching}
      onClick={() => void onChangeRole(email, role)}
    >
      Change its role
    </Button>
  )
}
