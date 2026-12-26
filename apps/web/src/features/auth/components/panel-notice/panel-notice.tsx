import Link from 'next/link'
import { ButtonLink, Heading, Icon } from '@swoosh/ui'
import type { PanelNoticeProps } from '../../types'
import styles from './panel-notice.module.css'

export function PanelNotice({ icon, title, text, link }: PanelNoticeProps) {
  return (
    <div className={styles.notice}>
      {icon && (
        <span className={styles.icon}>
          <Icon name={icon} />
        </span>
      )}
      {title && <Heading level={2}>{title}</Heading>}
      <output>{text}</output>
      {link && (
        <ButtonLink as={Link} href={link.href} icon="arrow-right">
          {link.label}
        </ButtonLink>
      )}
    </div>
  )
}
