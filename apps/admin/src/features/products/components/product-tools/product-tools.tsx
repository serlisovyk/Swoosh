import { Button, ButtonLink } from '@swoosh/ui'
import { AppLink } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import { useIsGuest } from '@/shared/session'
import { printSheet } from '../../utils'
import { GUEST_REASON_ID } from '../../constants'
import type { ProductToolsProps } from '../../types'
import styles from './product-tools.module.css'

export function ProductTools({ productId, hasUnsaved }: ProductToolsProps) {
  const isGuest = useIsGuest()

  return (
    <div className={styles.tools}>
      {isGuest && (
        <Button variant="outline" disabled aria-describedby={GUEST_REASON_ID}>
          Duplicate
        </Button>
      )}
      {!isGuest && (
        <ButtonLink
          as={AppLink}
          href={ROUTES.PRODUCT_COPY(productId)}
          variant="outline"
        >
          Duplicate
        </ButtonLink>
      )}
      <Button variant="outline" onClick={() => void printSheet()}>
        Print
      </Button>
      {hasUnsaved && (
        <p className={styles.note}>The sheet shows the saved product.</p>
      )}
    </div>
  )
}
