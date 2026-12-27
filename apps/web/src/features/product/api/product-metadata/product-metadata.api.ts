import type { Metadata } from 'next'
import { formatPrice } from '@swoosh/shared'
import { HIDDEN_PAGE_METADATA, ROUTES } from '@/shared/config'
import { createPageMetadata, toLinkImage } from '@/shared/utils'
import type { ProductScreenProps } from '../../types'
import { getProduct } from '../product'

export async function getProductMetadata(
  params: ProductScreenProps['params'],
): Promise<Metadata> {
  const { slug } = await params

  const product = await getProduct(slug)

  if (!product) return {}

  const { name, description, price, photos, isWithdrawn } = product

  if (isWithdrawn) return { ...HIDDEN_PAGE_METADATA, title: name }

  const photo = photos.find(({ sizes }) => sizes.length > 0)

  return createPageMetadata({
    title: name,
    description,
    path: ROUTES.PRODUCT(slug),
    image: toLinkImage(photo),
    linkDescription: `${formatPrice(price)}. ${description}`,
  })
}
