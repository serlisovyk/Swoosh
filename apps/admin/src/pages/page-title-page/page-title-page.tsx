import { useParams } from 'react-router'
import {
  findPage,
  PageTitleNotFound,
  PageTitleView,
} from '@/features/page-titles'
import { AdminOnlyPage } from '@/shared/components'
import { useIsAdmin, useIsGuest } from '@/shared/session'

export function PageTitlePage() {
  const { word = '' } = useParams()
  const isAdmin = useIsAdmin()
  const isGuest = useIsGuest()

  if (!isAdmin && !isGuest) {
    return <AdminOnlyPage heading="Page titles">{null}</AdminOnlyPage>
  }

  const page = findPage(word)

  if (!page) {
    return <PageTitleNotFound />
  }

  return <PageTitleView key={page} page={page} />
}
