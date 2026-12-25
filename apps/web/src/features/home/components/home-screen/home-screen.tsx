import Link from 'next/link'
import { Suspense } from 'react'
import { SHOP_NAME } from '@swoosh/shared'
import { ButtonLink, Heading, Spinner } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import { BrowserCategories } from '../browser-categories'
import { ServerCategories } from '../server-categories'
import styles from './home-screen.module.css'

export function HomeScreen() {
  return (
    <div className={styles.screen}>
      <Heading level={1}>{SHOP_NAME}</Heading>
      <ButtonLink
        as={Link}
        href={ROUTES.HOME}
        variant="orange"
        icon="arrow-right"
      >
        Go to the home page
      </ButtonLink>
      <Heading level={2}>Read on the server</Heading>
      <Suspense fallback={<Spinner />}>
        <ServerCategories />
      </Suspense>
      <Heading level={2}>Read in the browser</Heading>
      <BrowserCategories />
    </div>
  )
}
