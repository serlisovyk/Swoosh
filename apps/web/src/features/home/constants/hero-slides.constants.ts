import { ROUTES } from '@/shared/config'
import type { HeroSlideContent } from '../types'

export const HERO_PICTURE_SIZE = { width: 812, height: 600 }

export const HERO_SLIDES: readonly HeroSlideContent[] = [
  {
    id: 'new-arrivals',
    title: ['New', 'arrivals'],
    text: 'Fresh pairs of the season have just landed. Find yours while every size is still on the shelf.',
    label: 'Shop new in',
    href: ROUTES.NEW,
    picture: '/hero/new-arrivals.webp',
  },
  {
    id: 'running',
    title: ['Made for', 'running'],
    text: 'Light uppers and cushioned soles for easy miles, long distances and everything in between.',
    label: 'Shop running',
    href: ROUTES.CATEGORY('running'),
    picture: '/hero/running.webp',
  },
  {
    id: 'sale',
    title: ['Season', 'sale'],
    text: 'The pairs you have been watching, now at a lower price. Only while the sizes last.',
    label: 'Shop the sale',
    href: ROUTES.SALE,
    picture: '/hero/sale.webp',
  },
]
