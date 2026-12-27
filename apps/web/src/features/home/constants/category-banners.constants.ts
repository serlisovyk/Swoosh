import { ROUTES } from '@/shared/config'
import type { CategoryBannerContent } from '../types'

export const CATEGORY_BANNER_LABEL = 'Shop the collection'

export const CATEGORY_BANNER_SIZE = { width: 1000, height: 1100 }

export const CATEGORY_BANNERS: readonly CategoryBannerContent[] = [
  {
    title: 'High-tops that hold the ankle',
    href: ROUTES.CATEGORY('high-tops'),
    picture: '/home/high-tops.webp',
  },
  {
    title: 'Running pairs for every distance',
    href: ROUTES.CATEGORY('running'),
    picture: '/home/running.webp',
  },
]
