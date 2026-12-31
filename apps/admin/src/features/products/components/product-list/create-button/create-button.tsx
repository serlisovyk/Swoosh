import { useId } from 'react'
import { Button, ButtonLink } from '@swoosh/ui'
import { AppLink } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import { useIsGuest } from '@/shared/session'
import styles from '@/shared/list/styles/actions.module.css'

export function CreateButton() {
  const reasonId = useId()
  const isGuest = useIsGuest()

  if (!isGuest) {
    return (
      <ButtonLink as={AppLink} href={ROUTES.NEW_PRODUCT} icon="plus">
        New product
      </ButtonLink>
    )
  }

  return (
    <>
      <p id={reasonId} className={styles.reason}>
        A guest can not add a product.
      </p>
      <Button icon="plus" disabled aria-describedby={reasonId}>
        New product
      </Button>
    </>
  )
}
