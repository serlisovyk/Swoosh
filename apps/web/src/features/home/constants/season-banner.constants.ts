import { ROUTES } from '@/shared/config'
import type { SeasonBannerContent } from '../types'

export const SEASON_BANNER: SeasonBannerContent = {
  title: ['Hit of', 'the season'],
  text: 'The pairs our shop puts forward right now, in one place.',
  label: 'Shop best sellers',
  href: ROUTES.HITS,
  note: 'Look through the photos and read the reviews before you choose your size.',
  picture: '/home/season-hit.webp',
}
