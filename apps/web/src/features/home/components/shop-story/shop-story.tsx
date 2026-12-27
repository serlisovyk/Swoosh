import Image from 'next/image'
import Link from 'next/link'
import { SHOP_NAME } from '@swoosh/shared'
import { ButtonLink, Heading } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import styles from './shop-story.module.css'

export function ShopStory() {
  return (
    <section className={styles.story}>
      <Heading level={2} className={styles.title}>
        <span className={styles.line}>Online store</span>{' '}
        <span className={styles.lead}>{SHOP_NAME}</span>
      </Heading>
      <p className={styles.intro}>
        Welcome to <strong>{SHOP_NAME}</strong>, an online shop of sneakers for
        men, women and kids, for running and for every day. Narrow the catalog
        down by size, color and price, and save the pairs you like to your
        favorites.
      </p>
      <p className={styles.details}>
        <strong className={styles.subtitle}>Before you order</strong>
        The page of a pair shows which sizes are left in each color and what
        buyers wrote about it. Have the order brought by a courier or collect it
        from one of our stores, and pay online or when you receive it.
      </p>
      <Image
        className={styles.picture}
        src="/home/in-hand.webp"
        alt=""
        aria-hidden
        width={812}
        height={600}
        sizes="(width >= 768px) 50vw, 100vw"
      />
      <ButtonLink
        as={Link}
        href={ROUTES.ABOUT}
        icon="arrow-right"
        className={styles.button}
      >
        About the shop
      </ButtonLink>
    </section>
  )
}
