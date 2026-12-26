import Link from 'next/link'
import { Heading, Slider } from '@swoosh/ui'
import type { ProductSliderProps } from '../../types'
import { ProductCard } from '../product-card'
import sectionStyles from '../../styles/slider-section.module.css'
import styles from './product-slider.module.css'

export function ProductSlider({
  heading,
  products,
  viewAllHref,
  isWide = false,
  hasBorders = true,
}: ProductSliderProps) {
  const sectionClassName = hasBorders
    ? `${sectionStyles.section} ${styles.bordered}`
    : sectionStyles.section

  const sliderClassName = isWide
    ? `${styles.slider} ${styles.wide}`
    : styles.slider

  return (
    <section className={sectionClassName}>
      <div className={sectionStyles.content}>
        <Slider
          aria-label={heading}
          className={sliderClassName}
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
              <ProductCard product={product} isWide={isWide} />
            </div>
          ))}
        </Slider>
      </div>
    </section>
  )
}
