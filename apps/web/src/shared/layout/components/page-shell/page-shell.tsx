import type { PageShellProps } from '../../types'
import { CookieNotice } from '../cookie-notice'
import { Footer } from '../footer'
import { Header } from '../header'
import styles from './page-shell.module.css'

export function PageShell({
  children,
  catalogMenu,
  cartLink,
  newsletterForm,
}: PageShellProps) {
  const mainContentId = 'main-content'

  return (
    <div className={styles.shell}>
      <a href={`#${mainContentId}`} className={styles.skipLink}>
        Skip to content
      </a>
      <CookieNotice />
      <Header catalogMenu={catalogMenu} cartLink={cartLink} />
      <main id={mainContentId} tabIndex={-1} className={styles.main}>
        {children}
      </main>
      <Footer newsletterForm={newsletterForm} />
    </div>
  )
}
