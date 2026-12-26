import { Button } from '@swoosh/ui'
import { useLogOutMutation } from '../../../queries'

export function LogOutButton() {
  const { logOut, isLoggingOut } = useLogOutMutation()

  return (
    <Button
      variant="outline"
      isLoading={isLoggingOut}
      onClick={() => void logOut()}
    >
      Log out
    </Button>
  )
}
