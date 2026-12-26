import type { PropsWithChildren } from 'react'
import { CookieNotice } from '../cookie-notice'
import { Footer } from '../footer'
import { Header } from '../header'
import styles from './page-shell.module.css'

export function PageShell({ children }: PropsWithChildren) {
  const mainContentId = 'main-content'

  return (
    <div className={styles.shell}>
      <a href={`#${mainContentId}`} className={styles.skipLink}>
        Skip to content
      </a>
      <CookieNotice />
      <Header />
      <main id={mainContentId} tabIndex={-1} className={styles.main}>
        {children}
      </main>
      <Footer />
    </div>
  )
}
