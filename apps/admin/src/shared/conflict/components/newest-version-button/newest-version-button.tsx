import { Button } from '@swoosh/ui'
import type { NewestVersionButtonProps } from '../../types'

export function NewestVersionButton({
  isReading,
  isDisabled,
  onShow,
}: NewestVersionButtonProps) {
  return (
    <Button
      variant="outline"
      isLoading={isReading}
      disabled={isDisabled}
      onClick={() => void onShow()}
    >
      Show the new version
    </Button>
  )
}
