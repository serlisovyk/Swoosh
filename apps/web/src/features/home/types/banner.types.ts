export interface SeasonBannerContent {
  title: readonly [string, string]
  text: string
  label: string
  href: string
  note: string
  picture: string
}

export interface CategoryBannerContent {
  title: string
  href: string
  picture: string
}

export interface CategoryBannerProps {
  banner: CategoryBannerContent
}
