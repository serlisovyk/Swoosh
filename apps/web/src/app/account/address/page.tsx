import type { Metadata } from 'next'
import { AddressScreen } from '@/features/account'

export const metadata: Metadata = { title: 'My address' }

export default function AddressPage() {
  return <AddressScreen />
}
