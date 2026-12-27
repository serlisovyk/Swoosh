import type { Metadata } from 'next'
import { RegisterScreen } from '@/features/auth'
import { HIDDEN_PAGE_METADATA } from '@/shared/config'

export const metadata: Metadata = {
  ...HIDDEN_PAGE_METADATA,
  title: 'Registration',
}

export default function RegisterPage() {
  return <RegisterScreen />
}
