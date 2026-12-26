'use client'

import { Icon } from '@swoosh/ui'
import { useFavorites } from '@/shared/favorites'
import type { FavoriteButtonProps } from '../../types'
import styles from './favorite-button.module.css'

export function FavoriteButton({
  productId,
  productName,
}: FavoriteButtonProps) {
  const { favoriteIds, toggleFavorite } = useFavorites()

  const isFavorite = favoriteIds.includes(productId)

  return (
    <button
      type="button"
      className={styles.button}
      aria-label={`Add ${productName} to favorites`}
      aria-pressed={isFavorite}
      onClick={() => toggleFavorite(productId)}
    >
      <Icon name="heart" isFilled={isFavorite} />
    </button>
  )
}
