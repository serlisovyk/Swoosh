'use client'

import type { ErrorInfo } from 'next/error'
import '@swoosh/ui/fonts.css'
import '@swoosh/ui/tokens.css'
import { ErrorScreen } from '@/features/status-pages'
import { PageShell } from '@/shared/layout'
import './globals.css'

export default function GlobalErrorPage({ retry }: ErrorInfo) {
  return (
    <html lang="en">
      <body>
        <title>Something went wrong</title>
        <PageShell>
          <ErrorScreen onRetry={retry} />
        </PageShell>
      </body>
    </html>
  )
}
