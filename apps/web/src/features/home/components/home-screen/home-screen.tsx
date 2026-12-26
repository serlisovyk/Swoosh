import { SHOP_NAME } from '@swoosh/shared'
import { Heading } from '@swoosh/ui'
import { visuallyHidden } from '@/shared/styles'
import { Advantages } from '../advantages'
import { HeroSlider } from '../hero-slider'
import styles from './home-screen.module.css'

export function HomeScreen() {
  return (
    <div className={styles.screen}>
      <Heading level={1} className={visuallyHidden.hidden}>
        {SHOP_NAME}
      </Heading>
      <HeroSlider />
      <Advantages />
    </div>
  )
}
