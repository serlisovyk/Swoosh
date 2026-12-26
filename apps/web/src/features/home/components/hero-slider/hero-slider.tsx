import { Slider } from '@swoosh/ui'
import { HERO_SLIDES } from '../../constants'
import { HeroSlide } from './hero-slide'
import styles from './hero-slider.module.css'

export function HeroSlider() {
  return (
    <Slider
      aria-label="Offers"
      variant="round"
      hasDashes
      className={styles.hero}
    >
      {HERO_SLIDES.map((slide, index) => (
        <HeroSlide key={slide.id} slide={slide} isFirst={index === 0} />
      ))}
    </Slider>
  )
}
