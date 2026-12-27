import type { Metadata } from 'next'
import { PasswordScreen } from '@/features/account'

export const metadata: Metadata = { title: 'Change password' }

export default function PasswordPage() {
  return <PasswordScreen />
}
