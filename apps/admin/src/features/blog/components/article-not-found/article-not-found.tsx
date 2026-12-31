import { ROUTES } from '@/shared/config'
import { RecordNotFound } from '@/shared/record'

export function ArticleNotFound() {
  return (
    <RecordNotFound
      heading="Article not found"
      href={ROUTES.BLOG}
      linkLabel="Go to the blog"
    />
  )
}
