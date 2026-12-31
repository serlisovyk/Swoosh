import { useState, type MouseEvent } from 'react'
import { Form } from '@swoosh/forms'
import { Heading } from '@swoosh/ui'
import { PhotoBlock } from '@/shared/photos'
import { useIsGuest } from '@/shared/session'
import { usePhotoDialog } from '../../hooks'
import { createArticleFields } from '../../utils/article-fields'
import { GUEST_NOTE, GUEST_REASON_ID, TEXT_PANE } from '../../constants'
import type { ArticleFormProps, TextPane } from '../../types'
import { PhotoDialog } from '../photo-dialog'
import { TextTools } from '../text-tools'
import { PaneSwitch } from './pane-switch'
import styles from './article-form.module.css'

export function ArticleForm({
  article,
  cover,
  textPhotos,
  panel,
  formKey,
  ...formProps
}: ArticleFormProps) {
  const isGuest = useIsGuest()

  const [pane, setPane] = useState<TextPane>(TEXT_PANE.WRITE)

  const dialog = usePhotoDialog(textPhotos.add)

  const disabledReasonId = isGuest ? GUEST_REASON_ID : undefined
  const isPreview = pane === TEXT_PANE.PREVIEW

  const textFiles = {
    knownFileIds: [...textPhotos.sources.keys()],
    coverFileId: cover.fileId,
  }

  const fields = createArticleFields({
    article,
    textFiles,
    sources: textPhotos.sources,
    panel,
    cover: (
      <section aria-labelledby="cover-heading" className={styles.cover}>
        <Heading level={2} id="cover-heading" className={styles.heading}>
          Cover
        </Heading>
        <PhotoBlock list={cover} disabledReasonId={disabledReasonId} />
      </section>
    ),
    pane: <PaneSwitch pane={pane} onChange={setPane} />,
    tools: (
      <TextTools disabledReasonId={disabledReasonId} onPhoto={dialog.openFor} />
    ),
    classNames: {
      main: styles.main,
      writing: styles.writing,
      panes: styles.panes,
      write: isPreview ? `${styles.write} ${styles.away}` : styles.write,
      preview: isPreview ? styles.preview : `${styles.preview} ${styles.away}`,
      count: styles.count,
      hint: styles.hint,
      actions: styles.actions,
    },
  })

  function showText() {
    setPane(TEXT_PANE.WRITE)
  }

  function handleClick({ target }: MouseEvent) {
    const isAction =
      target instanceof Element && target.closest(`.${styles.actions}`)

    if (isAction) showText()
  }

  return (
    <div
      className={styles.layout}
      onClickCapture={handleClick}
      onSubmitCapture={showText}
    >
      {isGuest && <p id={GUEST_REASON_ID}>{GUEST_NOTE}</p>}
      <Form
        key={formKey}
        {...formProps}
        fields={fields}
        className={styles.form}
        disabled={isGuest}
      />
      <PhotoDialog dialog={dialog} />
    </div>
  )
}
