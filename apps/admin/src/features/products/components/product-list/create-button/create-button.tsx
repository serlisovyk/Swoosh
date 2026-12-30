import { useId } from 'react'
import { Button, ButtonLink } from '@swoosh/ui'
import { AppLink } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import { useIsGuest } from '@/shared/session'
import styles from './create-button.module.css'

export function CreateButton() {
  const reasonId = useId()
  const isGuest = useIsGuest()

  if (!isGuest) {
    return (
      <ButtonLink
        as={AppLink}
        href={ROUTES.NEW_PRODUCT}
        icon="plus"
        className={styles.create}
      >
        New product
      </ButtonLink>
    )
  }

  return (
    <>
      <p id={reasonId}>A guest can not add a product.</p>
      <Button
        icon="plus"
        className={styles.create}
        disabled
        aria-describedby={reasonId}
      >
        New product
      </Button>
    </>
  )
}
