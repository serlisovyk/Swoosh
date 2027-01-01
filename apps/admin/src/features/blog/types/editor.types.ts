import type { ComponentProps, ReactNode, Ref } from 'react'
import type { Form, FormItem } from '@swoosh/forms'
import type { Conflict } from '@/shared/conflict'
import type { ArticleDetailsFragment } from '@/shared/graphql/generated'
import type { PhotoList } from '@/shared/photos'
import type { useArticleCover, usePhotoDialog, useTextPhotos } from '../hooks'
import type { TEXT_PANE } from '../constants'

export type ArticleDetails = ArticleDetailsFragment

export interface ArticleFormValues {
  title: string
  slug: string
  topic: string
  summary: string
  text: string
}

export interface TextFiles {
  knownFileIds: string[]
  coverFileId: string | undefined
}

export type ArticlePhotoDetails = ArticleDetails['photos'][number]

export type TextPane = (typeof TEXT_PANE)[keyof typeof TEXT_PANE]

export interface AddedPhoto {
  fileId: string
  alt: string
  previewUrl: string
}

export interface PictureSource {
  alt: string
  url?: string
  note?: string
}

export interface RefusedText {
  text: string
  isUnsaved: (fileId: string) => boolean
}

export interface ArticleSaving {
  base: ArticleDetails
  cover: ReturnType<typeof useArticleCover>
  textPhotos: ReturnType<typeof useTextPhotos>
  conflict: Conflict<ArticleDetails>
  onSaved: (article: ArticleDetails) => void
}

export interface ArticleCreating extends Pick<
  ArticleSaving,
  'cover' | 'textPhotos'
> {
  onCreated: () => void
}

export type PhotoDialog = ReturnType<typeof usePhotoDialog>

export interface PhotoDialogProps {
  dialog: PhotoDialog
}

export interface TextToolsProps {
  disabledReasonId: string | undefined
  onPhoto: (textarea: HTMLTextAreaElement) => void
}

export interface ArticlePreviewProps {
  text: string
  sources: Map<string, PictureSource>
}

export interface PreviewPictureProps {
  source: PictureSource
}

export type ArticleField = FormItem<ArticleFormValues>

type ArticleFormBase = ComponentProps<typeof Form<ArticleFormValues>>

export interface ArticleClassNames {
  main: string | undefined
  writing: string | undefined
  panes: string | undefined
  write: string | undefined
  preview: string | undefined
  count: string | undefined
  hint: string | undefined
  actions: string | undefined
}

export interface ArticlePanel {
  state: ReactNode
  afterSubmit: ReactNode
}

export interface ArticleFieldsParts {
  article: ArticleDetails | undefined
  textFiles: TextFiles
  sources: Map<string, PictureSource>
  cover: ReactNode
  pane: ReactNode
  tools: ReactNode
  panel: ArticlePanel
  classNames: ArticleClassNames
}

export interface ArticleFormProps
  extends
    Omit<ArticleFormBase, 'fields' | 'className' | 'disabled'>,
    Pick<ArticleFieldsParts, 'article' | 'panel'> {
  formKey?: number | undefined
  cover: ReturnType<typeof useArticleCover>
  textPhotos: ReturnType<typeof useTextPhotos>
}

export interface ArticleCoverProps {
  list: PhotoList
  disabledReasonId: string | undefined
}

export interface ArticleStateLineProps {
  ref?: Ref<HTMLParagraphElement>
  article: ArticleDetails | undefined
}

export interface ArticleEditorProps {
  base: ArticleDetails
  article: ArticleDetails
  onBaseChange: (article: ArticleDetails) => void
}

export interface ArticleViewProps {
  id: string
}

export interface PaneSwitchProps {
  pane: TextPane
  onChange: (pane: TextPane) => void
}
