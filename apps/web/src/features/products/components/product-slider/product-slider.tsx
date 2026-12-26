import Link from 'next/link'
import { Heading, Slider } from '@swoosh/ui'
import type { ProductSliderProps } from '../../types'
import { ProductCard } from '../product-card'
import styles from './product-slider.module.css'

export function ProductSlider({
  heading,
  products,
  viewAllHref,
}: ProductSliderProps) {
  return (
    <section className={styles.section}>
      <div className={styles.content}>
        <Slider
          aria-label={heading}
          className={styles.slider}
          heading={
            <div className={styles.header}>
              <Heading level={2} isUppercase className={styles.heading}>
                {heading}
              </Heading>
              <Link className={styles.viewAll} href={viewAllHref}>
                View all
              </Link>
            </div>
          }
        >
          {products.map((product) => (
            <div key={product.id} className={styles.slide}>
              <ProductCard product={product} />
            </div>
          ))}
        </Slider>
      </div>
    </section>
  )
}
