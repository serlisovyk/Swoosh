import type { Metadata } from 'next'
import { ConfirmEmailScreen } from '@/features/auth'
import { HIDDEN_PAGE_METADATA } from '@/shared/config'

export const metadata: Metadata = {
  ...HIDDEN_PAGE_METADATA,
  title: 'Email confirmation',
}

export default function ConfirmEmailPage() {
  return <ConfirmEmailScreen />
}
