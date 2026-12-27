'use client'

import type { ErrorInfo } from 'next/error'
import '@swoosh/ui/fonts.css'
import '@swoosh/ui/tokens.css'
import { ErrorScreen } from '@/features/status-pages'
import './globals.css'
import styles from './global-error.module.css'

export default function GlobalErrorPage({ retry }: ErrorInfo) {
  return (
    <html lang="en">
      <body>
        <title>Something went wrong</title>
        <main className={styles.main}>
          <ErrorScreen onRetry={retry} />
        </main>
      </body>
    </html>
  )
}
