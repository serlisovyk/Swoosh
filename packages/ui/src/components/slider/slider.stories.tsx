import { Heading } from '@ui/components/heading'
import preview from '@ui/storybook/preview'
import { Slider } from './slider'
import styles from './slider.module.css'

const BANNERS = ['Air Max', 'Court Vision', 'Pegasus']
const PHOTOS = ['Side', 'Sole', 'Heel', 'Top']
const PAIRS = [
  'Air Max',
  'Court Vision',
  'Pegasus',
  'VaporMax',
  'Dunk Low',
  'Blazer Mid',
]

const banners = BANNERS.map((banner) => (
  <div key={banner} className={styles.storyBanner}>
    <p>{banner}</p>
    <a href="#catalog">Shop {banner}</a>
  </div>
))

const photos = PHOTOS.map((photo) => (
  <div key={photo} className={styles.storyPicture}>
    {photo}
  </div>
))

const cards = PAIRS.map((pair) => (
  <div key={pair} className={styles.storyCard}>
    <div className={styles.storyPicture}>{pair}</div>
    <a href="#product">{pair}</a>
  </div>
))

const cardsWithPhotos = PAIRS.map((pair) => (
  <div key={pair} className={styles.storyCard}>
    <Slider aria-label={`Photos of ${pair}`} hasArrows={false} hasDashes>
      {photos}
    </Slider>
    <a href="#product">{pair}</a>
  </div>
))

function renderHeading(text: string) {
  return (
    <Heading level={2} isUppercase>
      {text}
    </Heading>
  )
}

const meta = preview.meta({
  title: 'Slider',
  component: Slider,
  args: { 'aria-label': 'Offers', children: banners },
})

export const FullWidth = meta.story()

export const RoundControls = meta.story({
  args: { variant: 'round', hasDashes: true, className: styles.storyRound },
})

export const Selection = meta.story({
  args: {
    'aria-label': 'Similar pairs',
    heading: renderHeading('Similar pairs'),
    className: styles.storySelection,
    children: cards,
  },
})

export const PhotosWithDashes = meta.story({
  args: {
    'aria-label': 'Photos of the pair',
    hasArrows: false,
    hasDashes: true,
    className: styles.storyNarrow,
    children: photos,
  },
})

export const PhotosInsideCards = meta.story({
  args: {
    'aria-label': 'New pairs',
    heading: renderHeading('New pairs'),
    className: styles.storySelection,
    children: cardsWithPhotos,
  },
})

export const FewerThanFit = meta.story({
  args: {
    'aria-label': 'Favorite pairs',
    heading: renderHeading('Favorite pairs'),
    hasDashes: true,
    className: styles.storySelection,
    children: cards.slice(0, 2),
  },
})
