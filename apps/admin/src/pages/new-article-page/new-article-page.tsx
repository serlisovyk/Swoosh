import { ArticleCreation } from '@/features/blog'
import { AdminOnlyPage } from '@/shared/components'

export function NewArticlePage() {
  return (
    <AdminOnlyPage heading="New article">
      <ArticleCreation />
    </AdminOnlyPage>
  )
}
