import { ConfirmDialog } from '@/shared/components'
import { NO_PHOTOS_QUESTION } from '../../constants'
import type { PublishQuestionProps } from '../../types'

export function PublishQuestion({ isOpen, onAnswer }: PublishQuestionProps) {
  return (
    <ConfirmDialog
      {...NO_PHOTOS_QUESTION}
      isOpen={isOpen}
      isSending={false}
      isUndoable
      onClose={() => onAnswer(false)}
      onCloseRequest={() => onAnswer(false)}
      onConfirm={async () => onAnswer(true)}
    />
  )
}
