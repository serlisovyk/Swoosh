import type { Metadata } from 'next'
import { NotFoundScreen } from '@/features/status-pages'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFoundPage() {
  return <NotFoundScreen />
}
