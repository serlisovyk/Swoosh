import { LoadFailure } from '@swoosh/ui'
import { AppLink } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import type { CategoriesNoticeProps } from '../../../types'
import styles from './categories-notice.module.css'

export function CategoriesNotice({
  isEmpty,
  errorMessage,
  reload,
}: CategoriesNoticeProps) {
  if (errorMessage) {
    return <LoadFailure message={errorMessage} onRetry={reload} />
  }

  if (!isEmpty) return null

  return (
    <p>
      There are no categories yet.{' '}
      <AppLink href={ROUTES.CATEGORIES} className={styles.link}>
        Add one
      </AppLink>
    </p>
  )
}
