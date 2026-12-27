import type { Metadata } from 'next'
import { ResetPasswordScreen } from '@/features/auth'
import { HIDDEN_PAGE_METADATA } from '@/shared/config'

export const metadata: Metadata = {
  ...HIDDEN_PAGE_METADATA,
  title: 'New password',
}

export default function ResetPasswordPage() {
  return <ResetPasswordScreen />
}
