import { useRevalidator } from 'react-router'
import { Button } from '@swoosh/ui'
import { enterGuestView } from '@/shared/session'

export function GuestViewButton() {
  const { revalidate, state } = useRevalidator()

  function handleClick() {
    enterGuestView()
    void revalidate()
  }

  return (
    <Button
      variant="outline"
      isLoading={state === 'loading'}
      onClick={handleClick}
    >
      View as guest
    </Button>
  )
}
