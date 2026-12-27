import Image from 'next/image'
import Link from 'next/link'
import { Heading } from '@swoosh/ui'
import { CATEGORY_BANNER_LABEL, CATEGORY_BANNER_SIZE } from '../../../constants'
import type { CategoryBannerProps } from '../../../types'
import styles from './category-banner.module.css'

export function CategoryBanner({ banner }: CategoryBannerProps) {
  const { title, href, picture } = banner

  return (
    <section className={styles.banner}>
      <Image
        {...CATEGORY_BANNER_SIZE}
        className={styles.picture}
        src={picture}
        alt=""
        aria-hidden
        sizes="(width >= 1200px) 670px, (width >= 768px) 50vw, 100vw"
      />
      <Heading level={2} className={styles.title}>
        <Link className={styles.link} href={href}>
          {title}
        </Link>
      </Heading>
      <span className={styles.more} aria-hidden="true">
        {CATEGORY_BANNER_LABEL}
      </span>
    </section>
  )
}
