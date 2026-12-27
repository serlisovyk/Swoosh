import type { Metadata } from 'next'
import { AccountScreen } from '@/features/account'

export const metadata: Metadata = { title: 'Account' }

export default function AccountPage() {
  return <AccountScreen />
}
