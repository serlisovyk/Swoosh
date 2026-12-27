import type { Metadata } from 'next'
import { ForgotPasswordScreen } from '@/features/auth'
import { HIDDEN_PAGE_METADATA } from '@/shared/config'

export const metadata: Metadata = {
  ...HIDDEN_PAGE_METADATA,
  title: 'Password recovery',
}

export default function ForgotPasswordPage() {
  return <ForgotPasswordScreen />
}
