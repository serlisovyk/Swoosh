import Link from 'next/link'
import { Heading } from '@swoosh/ui'
import type { SliderHeaderProps } from '../../types'
import styles from './slider-header.module.css'

export function SliderHeader({ heading, viewAllHref }: SliderHeaderProps) {
  return (
    <div className={styles.header}>
      <Heading level={2} isUppercase className={styles.heading}>
        {heading}
      </Heading>
      <Link className={styles.viewAll} href={viewAllHref}>
        View all
      </Link>
    </div>
  )
}
