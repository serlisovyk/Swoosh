import { CookieNotice } from '../cookie-notice'
import { Footer } from '../footer'
import { Header } from '../header'
import type { PageShellProps } from '../../types'
import styles from './page-shell.module.css'

export function PageShell({ children, catalogMenu }: PageShellProps) {
  const mainContentId = 'main-content'

  return (
    <div className={styles.shell}>
      <a href={`#${mainContentId}`} className={styles.skipLink}>
        Skip to content
      </a>
      <CookieNotice />
      <Header catalogMenu={catalogMenu} />
      <main id={mainContentId} tabIndex={-1} className={styles.main}>
        {children}
      </main>
      <Footer />
    </div>
  )
}
