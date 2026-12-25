import { Icon } from '@ui/components/icon'
import { joinClassNames } from '@ui/utils'
import type { AccordionProps } from '@ui/types'
import styles from './accordion.module.css'

export function Accordion({
  items,
  variant = 'plain',
  className,
}: AccordionProps) {
  return (
    <div
      className={joinClassNames(styles.accordion, styles[variant], className)}
    >
      {items.map((item) => (
        <details key={item.id} className={styles.section}>
          <summary className={styles.summary}>
            {item.title}
            <span className={styles.chevron}>
              <Icon name="chevron-down" />
            </span>
          </summary>
          <div className={styles.content}>{item.content}</div>
        </details>
      ))}
    </div>
  )
}
