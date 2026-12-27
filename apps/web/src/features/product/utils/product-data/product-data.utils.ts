import { CENTS_IN_DOLLAR } from '@swoosh/shared'
import { ROUTES } from '@/shared/config'
import { SCHEMA_CONTEXT } from '@/shared/constants'
import { toAbsoluteUrl, toLinkImage } from '@/shared/utils'
import type { Product, ProductData } from '../../types'
import { hasStock } from '../stock.utils'

export function toProductData(product: Product, slug: string): ProductData {
  const { name, description, price, colors, photos, rating } = product

  const image = photos.flatMap((photo) => toLinkImage(photo)?.url ?? [])
  const stock = hasStock(colors) ? 'InStock' : 'OutOfStock'
  const offers = {
    '@type': 'Offer' as const,
    url: toAbsoluteUrl(ROUTES.PRODUCT(slug)),
    price: (price / CENTS_IN_DOLLAR).toFixed(2),
    priceCurrency: 'USD' as const,
    availability: `${SCHEMA_CONTEXT}/${stock}`,
  }

  const aggregateRating = {
    '@type': 'AggregateRating' as const,
    ratingValue: rating.average,
    reviewCount: rating.count,
  }
  const reviewed = rating.count > 0 ? { aggregateRating } : {}

  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'Product',
    name,
    description,
    image,
    offers,
    ...reviewed,
  }
}
