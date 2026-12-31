import type { SyntheticEvent } from 'react'
import { PHOTO_ALT_MAX_LENGTH } from '@swoosh/shared'
import { Button, Input } from '@swoosh/ui'
import { PHOTO_ACCEPT, PHOTO_FILE_HINT } from '@/shared/photos'
import { usePhotoAdding } from '../../../hooks'
import type { PhotoDialogProps } from '../../../types'
import styles from './photo-form.module.css'

export function PhotoForm({ dialog }: PhotoDialogProps) {
  const adding = usePhotoAdding(dialog)

  const { fileProblem, altProblem, failure, isSending } = adding

  function handleSubmit(event: SyntheticEvent) {
    event.preventDefault()
    void adding.send()
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <Input
        label="File"
        type="file"
        accept={PHOTO_ACCEPT}
        required
        hint={PHOTO_FILE_HINT}
        error={fileProblem}
        onChange={({ target }) => adding.chooseFile(target.files?.[0])}
      />
      <Input
        label="Description"
        maxLength={PHOTO_ALT_MAX_LENGTH}
        required
        error={altProblem}
        value={adding.alt}
        onChange={({ target }) => adding.changeAlt(target.value)}
      />
      {failure && <p role="alert">{failure}</p>}
      <div className={styles.buttons}>
        <Button variant="outline" onClick={dialog.cancel}>
          Go back
        </Button>
        <Button type="submit" isLoading={isSending}>
          Add photo
        </Button>
      </div>
    </form>
  )
}
