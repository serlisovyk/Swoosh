import { ARTICLE_TOPIC_LABELS, formatDate } from '@swoosh/shared'
import type { TableColumn } from '@swoosh/ui'
import { ArticleActions } from '../../components/article-actions'
import { StateCell } from '../../components/state-cell'
import { TitleCell } from '../../components/title-cell'
import type { ArticleColumnsParts, ArticleRow } from '../../types'

export function createArticleColumns({
  isGuest,
  onAsk,
}: ArticleColumnsParts): TableColumn<ArticleRow>[] {
  return [
    {
      id: 'article',
      header: 'Article',
      hasLongWords: true,
      renderCell: (article) => <TitleCell article={article} />,
    },
    {
      id: 'topic',
      header: 'Topic',
      renderCell: ({ topic }) => ARTICLE_TOPIC_LABELS[topic],
    },
    {
      id: 'state',
      header: 'State',
      renderCell: (article) => <StateCell article={article} />,
    },
    {
      id: 'date',
      header: 'Date',
      renderCell: ({ publishedAt }) => publishedAt && formatDate(publishedAt),
    },
    {
      id: 'actions',
      header: 'Actions',
      renderCell: (article) => (
        <ArticleActions article={article} isGuest={isGuest} onAsk={onAsk} />
      ),
    },
  ]
}
