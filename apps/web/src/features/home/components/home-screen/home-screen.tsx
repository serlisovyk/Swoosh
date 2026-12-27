import { SHOP_NAME } from '@swoosh/shared'
import { Heading } from '@swoosh/ui'
import { visuallyHidden } from '@/shared/styles'
import { BEST_SELLERS, NEW_ARRIVALS, ON_SALE } from '../../constants'
import { Advantages } from '../advantages'
import { CategoryBanners } from '../category-banners'
import { ColorScene } from '../color-scene'
import { LatestArticles } from '../latest-articles'
import { ProductCollection } from '../product-collection'
import { SeasonBanner } from '../season-banner'
import { ShopStory } from '../shop-story'
import styles from './home-screen.module.css'

export function HomeScreen() {
  return (
    <>
      <Heading level={1} className={visuallyHidden.hidden}>
        {SHOP_NAME}
      </Heading>
      <ColorScene />
      <div className={styles.screen}>
        <Advantages />
      </div>
      <ProductCollection collection={NEW_ARRIVALS} />
      <ProductCollection collection={BEST_SELLERS} />
      <SeasonBanner />
      <LatestArticles />
      <ProductCollection collection={ON_SALE} />
      <CategoryBanners />
      <ShopStory />
    </>
  )
}
