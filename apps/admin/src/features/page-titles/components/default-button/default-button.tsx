import { Button } from '@swoosh/ui'
import { emptyFields } from '../../utils'
import { EMPTIED_FIELD_NAMES } from '../../constants'
import type { DefaultButtonProps } from '../../types'

export function DefaultButton({ isDisabled }: DefaultButtonProps) {
  return (
    <Button
      variant="outline"
      disabled={isDisabled}
      onClick={({ currentTarget }) =>
        emptyFields(currentTarget, EMPTIED_FIELD_NAMES)
      }
    >
      Use the default
    </Button>
  )
}
