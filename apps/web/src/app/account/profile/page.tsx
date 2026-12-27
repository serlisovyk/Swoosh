import type { Metadata } from 'next'
import { ProfileScreen } from '@/features/account'

export const metadata: Metadata = { title: 'Edit profile' }

export default function ProfilePage() {
  return <ProfileScreen />
}
