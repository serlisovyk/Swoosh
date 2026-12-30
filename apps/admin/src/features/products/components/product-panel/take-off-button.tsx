import { Button } from '@swoosh/ui'
import { useIsGuest } from '@/shared/session'
import type { TakeOffButtonProps } from '../../types'

export function TakeOffButton({
  isTakingOff,
  isDisabled,
  onClick,
}: TakeOffButtonProps) {
  const isGuest = useIsGuest()

  return (
    <Button
      variant="outline"
      isLoading={isTakingOff}
      disabled={isGuest || isDisabled}
      onClick={onClick}
    >
      Take off sale
    </Button>
  )
}
