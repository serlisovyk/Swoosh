import { AboutScreen } from '@/features/about'
import { ROUTES } from '@/shared/config'
import { createPageMetadata } from '@/shared/utils'

export const metadata = createPageMetadata({
  title: 'About us',
  description:
    'Who we are: an online shop of original sneakers, with delivery by courier and free pickup in our shops.',
  path: ROUTES.ABOUT,
})

export default function AboutPage() {
  return <AboutScreen />
}
