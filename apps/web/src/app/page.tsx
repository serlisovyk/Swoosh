import { SHOP_NAME } from '@swoosh/shared'
import { HomeScreen } from '@/features/home'
import { ROUTES } from '@/shared/config'
import { SHOP_DESCRIPTION } from '@/shared/constants'
import { createPageMetadata } from '@/shared/utils'

export const metadata = createPageMetadata({
  title: { absolute: `${SHOP_NAME} | Original sneakers online` },
  description: SHOP_DESCRIPTION,
  path: ROUTES.HOME,
})

export default function HomePage() {
  return <HomeScreen />
}
