import { Button, IconButton } from '@swoosh/ui'
import {
  toArticleState,
  toDeleteButtonId,
  toPublicationButtonId,
} from '../../utils'
import {
  ARTICLE_ACTION,
  GUEST_REASON_ID,
  PUBLICATION_BUTTONS,
} from '../../constants'
import type { ArticleActionsProps } from '../../types'
import styles from './article-actions.module.css'
import rowStyles from '@/shared/styles/row-button.module.css'

export function ArticleActions({
  article,
  isGuest,
  onAsk,
}: ArticleActionsProps) {
  const { id, title, publishedAt } = article

  const [main, extra] = PUBLICATION_BUTTONS[toArticleState(publishedAt)]

  const describedBy = isGuest ? GUEST_REASON_ID : undefined

  return (
    <div className={styles.actions}>
      <Button
        id={toPublicationButtonId(id)}
        variant="outline"
        aria-label={`${main.label} ${title}`}
        aria-describedby={describedBy}
        className={styles.publication}
        disabled={isGuest}
        onClick={() => onAsk(main.action, article)}
      >
        {main.label}
      </Button>
      {extra && (
        <Button
          variant="outline"
          aria-label={`${extra.label} ${title}`}
          aria-describedby={describedBy}
          className={styles.publication}
          disabled={isGuest}
          onClick={() => onAsk(extra.action, article)}
        >
          {extra.label}
        </Button>
      )}
      <IconButton
        id={toDeleteButtonId(id)}
        icon="trash"
        aria-label={`Delete ${title}`}
        aria-describedby={describedBy}
        className={rowStyles.button}
        disabled={isGuest}
        onClick={() => onAsk(ARTICLE_ACTION.DELETE, article)}
      />
    </div>
  )
}
