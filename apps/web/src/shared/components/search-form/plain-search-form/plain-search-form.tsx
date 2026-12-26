import Form from 'next/form'
import { NAME_MAX_LENGTH } from '@swoosh/shared'
import { IconButton } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import type { PlainSearchFormProps } from '@/shared/types'
import styles from '../search-form.module.css'

export function PlainSearchForm({
  variant,
  search,
  onSubmit,
}: PlainSearchFormProps) {
  const className = `${styles.search} ${styles[variant]}`

  return (
    <search className={className}>
      <Form action={ROUTES.CATALOG} className={styles.form} onSubmit={onSubmit}>
        <input
          key={search}
          type="search"
          name="search"
          className={styles.field}
          aria-label="Search the catalog"
          placeholder="Search the catalog…"
          defaultValue={search}
          maxLength={NAME_MAX_LENGTH}
        />
        <IconButton
          type="submit"
          icon="search"
          aria-label="Search"
          className={styles.submit}
        />
      </Form>
    </search>
  )
}
