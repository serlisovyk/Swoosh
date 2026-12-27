import { CATEGORY_BANNERS } from '../../constants'
import { CategoryBanner } from './category-banner'
import styles from './category-banners.module.css'

export function CategoryBanners() {
  return (
    <div className={styles.banners}>
      {CATEGORY_BANNERS.map((banner) => (
        <CategoryBanner key={banner.href} banner={banner} />
      ))}
    </div>
  )
}
