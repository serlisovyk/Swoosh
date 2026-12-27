import type { Metadata } from 'next'
import { ConfirmEmailChangeScreen } from '@/features/auth'
import { HIDDEN_PAGE_METADATA } from '@/shared/config'

export const metadata: Metadata = {
  ...HIDDEN_PAGE_METADATA,
  title: 'Change of email',
}

export default function ConfirmEmailChangePage() {
  return <ConfirmEmailChangeScreen />
}
