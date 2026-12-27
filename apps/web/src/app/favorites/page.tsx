import type { Metadata } from 'next'
import { FavoritesScreen } from '@/features/favorites'
import { HIDDEN_PAGE_METADATA } from '@/shared/config'

export const metadata: Metadata = {
  ...HIDDEN_PAGE_METADATA,
  title: 'Favorites',
}

export default function FavoritesPage() {
  return <FavoritesScreen />
}
