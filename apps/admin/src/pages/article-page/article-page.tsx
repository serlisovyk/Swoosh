import { useParams } from 'react-router'
import { ArticleView } from '@/features/blog'
import { AdminOnlyPage } from '@/shared/components'
import { useIsAdmin, useIsGuest } from '@/shared/session'

export function ArticlePage() {
  const { id = '' } = useParams()
  const isAdmin = useIsAdmin()
  const isGuest = useIsGuest()

  if (!isAdmin && !isGuest) {
    return <AdminOnlyPage heading="Article">{null}</AdminOnlyPage>
  }

  return <ArticleView key={id} id={id} />
}
