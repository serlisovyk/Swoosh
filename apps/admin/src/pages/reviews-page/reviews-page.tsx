import { ReviewList } from '@/features/reviews'
import { Page } from '@/shared/components'

export function ReviewsPage() {
  return (
    <Page heading="Reviews">
      <ReviewList />
    </Page>
  )
}
