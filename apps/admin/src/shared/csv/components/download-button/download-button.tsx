import { useId } from 'react'
import { Button } from '@swoosh/ui'
import { useCsvDownload } from '../../hooks'
import { EMPTY_CSV_REASON } from '../../constants'
import type { DownloadButtonProps } from '../../types'
import styles from '@/shared/list/styles/actions.module.css'

export function DownloadButton({
  name,
  isEmpty,
  disabledReason,
  onLoad,
}: DownloadButtonProps) {
  const reasonId = useId()

  const { isPreparing, download } = useCsvDownload(name, onLoad)

  const emptyReason = isEmpty ? EMPTY_CSV_REASON : undefined
  const reason = disabledReason ?? emptyReason
  const describedBy = reason ? reasonId : undefined

  return (
    <>
      {reason && (
        <p id={reasonId} className={styles.reason}>
          {reason}
        </p>
      )}
      <Button
        variant="outline"
        disabled={Boolean(reason)}
        isLoading={isPreparing}
        aria-describedby={describedBy}
        onClick={() => void download()}
      >
        Download CSV
      </Button>
    </>
  )
}
