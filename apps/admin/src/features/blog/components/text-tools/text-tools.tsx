import type { MouseEvent } from 'react'
import { Button } from '@swoosh/ui'
import { applyTextTool, findTextarea } from '../../utils'
import { TEXT_TOOLS } from '../../constants/text-tools.constants'
import type { TextToolsProps } from '../../types'
import styles from './text-tools.module.css'

export function TextTools({ disabledReasonId, onPhoto }: TextToolsProps) {
  const isDisabled = Boolean(disabledReasonId)

  function handlePhoto(event: MouseEvent<HTMLButtonElement>) {
    const textarea = findTextarea(event.currentTarget)

    if (textarea) onPhoto(textarea)
  }

  return (
    <fieldset aria-label="Formatting" className={styles.tools}>
      {TEXT_TOOLS.map(({ label, createEdit }) => (
        <Button
          key={label}
          variant="outline"
          className={styles.tool}
          disabled={isDisabled}
          aria-describedby={disabledReasonId}
          onClick={({ currentTarget }) =>
            applyTextTool(currentTarget, createEdit)
          }
        >
          {label}
        </Button>
      ))}
      <Button
        variant="outline"
        className={styles.tool}
        disabled={isDisabled}
        aria-describedby={disabledReasonId}
        onClick={handlePhoto}
      >
        Photo
      </Button>
    </fieldset>
  )
}
