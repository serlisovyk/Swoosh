import { SHOP_NAME, SITE_PAGE } from '@swoosh/shared'
import { HomeScreen } from '@/features/home'
import { ROUTES } from '@/shared/config'
import { getPageTexts } from '@/shared/page-titles'
import { createPageMetadata } from '@/shared/utils'

export async function generateMetadata() {
  const { title, description } = await getPageTexts(SITE_PAGE.HOME)

  return createPageMetadata({
    title: { absolute: `${SHOP_NAME} | ${title}` },
    description,
    path: ROUTES.HOME,
  })
}

export default function HomePage() {
  return <HomeScreen />
}
