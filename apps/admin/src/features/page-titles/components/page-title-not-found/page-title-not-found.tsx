import { ROUTES } from '@/shared/config'
import { RecordNotFound } from '@/shared/record'

export function PageTitleNotFound() {
  return (
    <RecordNotFound
      heading="Page not found"
      href={ROUTES.PAGE_TITLES}
      linkLabel="Go to page titles"
    />
  )
}
