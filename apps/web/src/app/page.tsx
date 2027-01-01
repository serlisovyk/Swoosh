import { SHOP_NAME, SITE_PAGE_TEXTS } from '@swoosh/shared'
import { HomeScreen } from '@/features/home'
import { ROUTES } from '@/shared/config'
import { createPageMetadata } from '@/shared/utils'

export const metadata = createPageMetadata({
  ...SITE_PAGE_TEXTS.HOME,
  title: { absolute: `${SHOP_NAME} | ${SITE_PAGE_TEXTS.HOME.title}` },
  path: ROUTES.HOME,
})

export default function HomePage() {
  return <HomeScreen />
}
