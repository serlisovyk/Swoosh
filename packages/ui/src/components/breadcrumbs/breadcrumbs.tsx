import { Icon } from '@ui/components/icon'
import { joinClassNames } from '@ui/utils'
import type { BreadcrumbsProps } from '@ui/types'
import styles from './breadcrumbs.module.css'

export function Breadcrumbs({
  links,
  current,
  as: Link = 'a',
  className,
}: BreadcrumbsProps) {
  return (
    <nav
      aria-label="Breadcrumbs"
      className={joinClassNames(styles.breadcrumbs, className)}
    >
      <ol className={styles.list}>
        {links.map((link) => (
          <li key={link.href} className={styles.item}>
            <Link href={link.href} className={styles.link}>
              {link.label}
            </Link>
            <span className={styles.arrow}>
              <Icon name="arrow-right" />
            </span>
          </li>
        ))}
        <li className={styles.item}>
          <span className={styles.current} aria-current="page">
            {current}
          </span>
        </li>
      </ol>
    </nav>
  )
}
