import type { Metadata } from 'next'
import { DeleteAccountScreen } from '@/features/account'

export const metadata: Metadata = { title: 'Delete account' }

export default function DeleteAccountPage() {
  return <DeleteAccountScreen />
}
