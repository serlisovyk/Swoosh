'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ButtonLink, Heading, Icon } from '@swoosh/ui'
import type { AuthSwitchProps } from '../../types'
import styles from './auth-switch.module.css'

export function AuthSwitch({
  path,
  title,
  linkText,
  children,
}: AuthSwitchProps) {
  const searchParams = useSearchParams()

  const query = searchParams.toString()
  const href = query ? `${path}?${query}` : path

  return (
    <section className={styles.authSwitch}>
      <span className={styles.icon}>
        <Icon name="user-plus" />
      </span>
      <Heading level={2} className={styles.content}>
        {title}
      </Heading>
      <div className={styles.text}>{children}</div>
      <ButtonLink
        as={Link}
        href={href}
        variant="orange"
        icon="arrow-right"
        className={styles.link}
      >
        {linkText}
      </ButtonLink>
    </section>
  )
}
