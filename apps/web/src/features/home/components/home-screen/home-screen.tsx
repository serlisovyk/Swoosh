import { SHOP_NAME } from '@swoosh/shared'
import { Heading } from '@swoosh/ui'
import visuallyHidden from '@/shared/styles/visually-hidden.module.css'

export function HomeScreen() {
  return (
    <div>
      <Heading level={1} className={visuallyHidden.hidden}>
        {SHOP_NAME}
      </Heading>
    </div>
  )
}
