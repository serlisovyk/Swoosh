import Link from 'next/link'
import { Suspense } from 'react'
import { Breadcrumbs, Heading } from '@swoosh/ui'
import { ProductGridSkeleton } from '@/features/products'
import { HOME_LINK } from '@/shared/constants'
import { FavoritesContent } from '../favorites-content'
import styles from './favorites-screen.module.css'

export function FavoritesScreen() {
  const title = 'Favorites'

  return (
    <div className={styles.screen}>
      <Breadcrumbs as={Link} links={[HOME_LINK]} current={title} />
      <Heading level={1}>{title}</Heading>
      <Suspense fallback={<ProductGridSkeleton />}>
        <FavoritesContent />
      </Suspense>
    </div>
  )
}
