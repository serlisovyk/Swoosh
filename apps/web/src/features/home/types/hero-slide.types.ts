export interface HeroSlideContent {
  id: string
  title: readonly [string, string]
  text: string
  label: string
  href: string
  picture: string
}

export interface HeroSlideProps {
  slide: HeroSlideContent
  isFirst: boolean
}
