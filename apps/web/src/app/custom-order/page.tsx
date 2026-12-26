import type { Metadata } from 'next'
import { CustomOrderScreen } from '@/features/custom-order'

export const metadata: Metadata = { title: 'Custom order' }

export default function CustomOrderPage() {
  return <CustomOrderScreen />
}
