import { useState } from 'react'
import { Form } from '@swoosh/forms'
import { UnsavedGuard } from '@/shared/components'
import { useIsGuest } from '@/shared/session'
import { usePageTitleSave } from '../../hooks'
import { createPageTitleFields } from '../../utils/page-title-fields'
import { GUEST_NOTE } from '../../constants'
import type { PageTitleEditorProps } from '../../types'
import styles from './page-title-editor.module.css'

export function PageTitleEditor({ pageTitle }: PageTitleEditorProps) {
  const isGuest = useIsGuest()

  const [isDirty, setIsDirty] = useState(false)

  const { savedValues, save } = usePageTitleSave(pageTitle)

  const fields = createPageTitleFields({
    page: pageTitle.page,
    isGuest,
    classNames: {
      texts: styles.texts,
      field: styles.field,
      preview: styles.preview,
      actions: styles.actions,
    },
  })

  return (
    <>
      {isGuest && <p className={styles.guest}>{GUEST_NOTE}</p>}
      <Form
        className={styles.form}
        fields={fields}
        defaultValues={savedValues}
        submitLabel="Save"
        disabled={isGuest}
        onDirtyChange={setIsDirty}
        onSubmit={save}
      />
      <UnsavedGuard hasUnsaved={isDirty} />
    </>
  )
}
