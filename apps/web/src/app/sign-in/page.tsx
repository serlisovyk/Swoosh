import type { Metadata } from 'next'
import { SignInScreen } from '@/features/auth'
import { HIDDEN_PAGE_METADATA } from '@/shared/config'

export const metadata: Metadata = {
  ...HIDDEN_PAGE_METADATA,
  title: 'Sign in',
}

export default function SignInPage() {
  return <SignInScreen />
}
