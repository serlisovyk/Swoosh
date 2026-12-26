import { Icon } from '@swoosh/ui'
import type { ContactItemProps } from '../../types'
import styles from './contact-item.module.css'

export function ContactItem({ icon, title, children }: ContactItemProps) {
  return (
    <li className={styles.item}>
      <span className={styles.icon}>
        <Icon name={icon} />
      </span>
      <div className={styles.text}>
        <strong>{title}</strong>
        {children}
      </div>
    </li>
  )
}
