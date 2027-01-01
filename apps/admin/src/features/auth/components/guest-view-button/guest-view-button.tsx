import { useRevalidator } from 'react-router'
import { Button } from '@swoosh/ui'
import { enterGuestView } from '@/shared/session'

export function GuestViewButton() {
  const { revalidate, state } = useRevalidator()

  const isLoading = state === 'loading'

  function handleClick() {
    enterGuestView()
    void revalidate()
  }

  return (
    <Button variant="outline" isLoading={isLoading} onClick={handleClick}>
      View as guest
    </Button>
  )
}
