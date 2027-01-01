import { AttentionList, Statistics } from '@/features/home'
import { Page } from '@/shared/components'

export function HomePage() {
  return (
    <Page heading="Home">
      <AttentionList />
      <Statistics />
    </Page>
  )
}
