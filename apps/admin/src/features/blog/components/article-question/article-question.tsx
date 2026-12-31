import { ConfirmDialog } from '@/shared/components'
import { ARTICLE_ACTION, ARTICLE_QUESTIONS } from '../../constants'
import type { ArticleQuestionProps } from '../../types'

export function ArticleQuestion({ question }: ArticleQuestionProps) {
  const { isOpen, asked, errorMessage, isSending, cancel, close, confirm } =
    question

  if (!asked) return

  const { action, article } = asked

  const { toTitle, warning, confirmLabel } = ARTICLE_QUESTIONS[action]

  return (
    <ConfirmDialog
      title={toTitle(article.title)}
      warning={warning}
      confirmLabel={confirmLabel}
      isOpen={isOpen}
      isSending={isSending}
      isUndoable={action !== ARTICLE_ACTION.DELETE}
      onClose={close}
      onCloseRequest={cancel}
      onConfirm={confirm}
    >
      {errorMessage && <p role="alert">{errorMessage}</p>}
    </ConfirmDialog>
  )
}
