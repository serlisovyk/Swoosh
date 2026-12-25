export const FAVORITE_CARD = `
  id name slug price oldPrice discountPercent isHit isNew isInStock
  category { name slug }
  colors { name hex }
  photos { alt sizes { url width height } }
`

export const ADD_FAVORITES = `mutation ($input: AddFavoritesInput!) {
  addFavorites(input: $input)
}`

export const FAVORITE_IDS = '{ favoriteProductIds }'

export const FAVORITES = `query ($input: FavoritesInput!) {
  favorites(input: $input) { total items { ${FAVORITE_CARD} } }
}`
