import { ArticleList } from '@/features/blog'
import { AdminOnlyPage } from '@/shared/components'

export function BlogPage() {
  return (
    <AdminOnlyPage heading="Blog">
      <ArticleList />
    </AdminOnlyPage>
  )
}
