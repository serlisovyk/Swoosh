'use client'

import type { ErrorInfo } from 'next/error'
import { ErrorScreen } from '@/features/status-pages'

export default function ErrorPage({ retry }: ErrorInfo) {
  return <ErrorScreen onRetry={retry} />
}
