import { PageTitleList } from '@/features/page-titles'
import { AdminOnlyPage } from '@/shared/components'

export function PageTitlesPage() {
  return (
    <AdminOnlyPage heading="Page titles">
      <PageTitleList />
    </AdminOnlyPage>
  )
}
