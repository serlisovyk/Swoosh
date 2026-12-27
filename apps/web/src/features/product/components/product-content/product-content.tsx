import { FavoriteButton, ProductBadges } from '@/features/products'
import { JsonLd, PageBreadcrumbs } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import { HOME_LINK } from '@/shared/constants'
import { getProduct } from '../../api'
import { hasStock, toProductData } from '../../utils'
import { CATALOG_LINK } from '../../constants'
import type { ProductScreenProps } from '../../types'
import { ProductDetails } from '../product-details'
import { ProductGallery } from '../product-gallery'
import { ProductSummary } from '../product-summary'
import styles from './product-content.module.css'

export async function ProductContent({ params }: ProductScreenProps) {
  const { slug } = await params

  const product = await getProduct(slug)

  if (!product) {
    return (
      <p className={styles.message} role="alert">
        The product could not be loaded.
      </p>
    )
  }

  const { id, name, category, colors, photos, isWithdrawn } = product

  const categoryLink = {
    label: category.name,
    href: ROUTES.CATEGORY(category.slug),
  }
  const links = [HOME_LINK, CATALOG_LINK, categoryLink]

  const readyPhotos = photos.filter(({ sizes }) => sizes.length > 0)
  const isInStock = hasStock(colors)

  return (
    <>
      {!isWithdrawn && <JsonLd data={toProductData(product, slug)} />}
      <PageBreadcrumbs links={links} current={name} />
      <article className={styles.product}>
        <div className={styles.media}>
          <ProductGallery photos={readyPhotos} />
          {!isWithdrawn && (
            <ProductBadges product={{ ...product, isInStock }} />
          )}
          {!isWithdrawn && <FavoriteButton productId={id} productName={name} />}
        </div>
        <ProductSummary product={product} />
        <ProductDetails product={product} />
      </article>
    </>
  )
}
