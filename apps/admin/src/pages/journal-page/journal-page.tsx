import { JournalList } from '@/features/journal'
import { Page } from '@/shared/components'
import { useIsGuest } from '@/shared/session'

export function JournalPage() {
  const isGuest = useIsGuest()

  return (
    <Page heading="Journal">
      {isGuest && <p>The journal is for the staff only.</p>}
      {!isGuest && <JournalList />}
    </Page>
  )
}
