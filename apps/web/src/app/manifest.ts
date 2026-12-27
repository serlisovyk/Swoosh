import type { MetadataRoute } from 'next'
import { SHOP_NAME } from '@swoosh/shared'
import { ROUTES } from '@/shared/config'
import { SHOP_DESCRIPTION, THEME_COLOR } from '@/shared/constants'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SHOP_NAME,
    short_name: 'Swoosh',
    description: SHOP_DESCRIPTION,
    start_url: ROUTES.HOME,
    display: 'browser',
    theme_color: THEME_COLOR,
    background_color: THEME_COLOR,
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
