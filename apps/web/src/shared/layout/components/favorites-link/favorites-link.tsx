'use client'

import { IconButtonLink } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import { useFavorites, useGuestFavoritesMerge } from '@/shared/favorites'
import { getFavoritesLinkName } from '../../utils'
import { NavLink } from '../nav-link'

export function FavoritesLink() {
  const { favoriteIds } = useFavorites()
  useGuestFavoritesMerge()

  const favoriteCount = favoriteIds.length

  return (
    <IconButtonLink
      as={NavLink}
      href={ROUTES.FAVORITES}
      icon="heart"
      count={favoriteCount}
      aria-label={getFavoritesLinkName(favoriteCount)}
    />
  )
}
