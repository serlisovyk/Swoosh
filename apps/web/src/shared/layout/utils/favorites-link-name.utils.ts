export function getFavoritesLinkName(favoriteCount: number) {
  if (favoriteCount === 0) return 'Favorites'

  if (favoriteCount === 1) return 'Favorites, 1 product'

  return `Favorites, ${favoriteCount} products`
}
