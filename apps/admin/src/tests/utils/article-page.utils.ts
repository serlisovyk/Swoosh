import { jest } from '@jest/globals'
import { act, fireEvent, screen } from '@testing-library/react'
import type { ArticleDetails } from '@/features/blog/types'
import { ArticleTopic, PhotoState, UserRole } from '@/shared/graphql/generated'
import type { ApiAnswer } from '../types'
import { createRefusal, createUserAnswer } from './answers.utils'
import { stubApi } from './api.utils'
import { STORAGE_URL } from './product-photos.utils'

type Answer = (variables: unknown) => ApiAnswer | Promise<ApiAnswer>

export const ARTICLE_ID = '0193a3a0-0000-7000-8000-000000000002'

export function createArticlePhoto(
  fileId: string,
  state: PhotoState = PhotoState.READY,
): ArticleDetails['photos'][number] {
  const url = `${STORAGE_URL}/${fileId}.webp`
  const isReady = state === PhotoState.READY

  return {
    __typename: 'ArticlePhoto',
    fileId,
    alt: fileId,
    state,
    sizes: isReady ? [{ __typename: 'PhotoSize', url }] : [],
  }
}

export function createArticleDetails(
  changes: Partial<ArticleDetails> = {},
): ArticleDetails {
  return {
    __typename: 'Article',
    id: ARTICLE_ID,
    title: 'Suede care',
    slug: 'suede-care',
    summary: 'How to keep suede clean.',
    topic: ArticleTopic.TIPS,
    text: 'Brush the pair.',
    publishedAt: null,
    version: 1,
    cover: null,
    photos: [],
    ...changes,
  }
}

export function createArticleAnswer(
  operation: 'adminArticle' | 'createArticle' | 'updateArticle',
  changes: Partial<ArticleDetails> = {},
) {
  return { data: { [operation]: createArticleDetails(changes) } }
}

export function stubArticlePageApi(role: UserRole | null = UserRole.ADMIN) {
  const api = stubApi()

  const article = jest.fn<Answer>()
  const create = jest.fn<Answer>()
  const update = jest.fn<Answer>()
  const createUpload = jest.fn<Answer>()
  const finishUpload = jest.fn<Answer>()

  article.mockReturnValue(createArticleAnswer('adminArticle'))

  let uploads = 0

  createUpload.mockImplementation(() => {
    const id = `file-${(uploads += 1)}`
    const url = `${STORAGE_URL}/${id}`

    return { data: { createUpload: { __typename: 'Upload', id, url } } }
  })
  finishUpload.mockReturnValue({
    data: { finishUpload: { __typename: 'UploadedFile', id: 'file-1' } },
  })

  const answers: Partial<Record<string, Answer>> = {
    AdminArticle: article,
    CreateArticle: create,
    UpdateArticle: update,
    CreateUpload: createUpload,
    FinishUpload: finishUpload,
  }

  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') {
      if (!role) return createRefusal('UNAUTHORIZED')

      return createUserAnswer(role)
    }

    const answer = answers[operationName]

    if (!answer) return new Error(`The page sent ${operationName}`)

    return answer(variables)
  })

  return { ...api, article, create, update, createUpload, finishUpload }
}

export function getTextField() {
  return screen.getByRole<HTMLTextAreaElement>('textbox', {
    name: /^Text( \*)?$/,
  })
}

export function selectText(start: number, end = start) {
  getTextField().setSelectionRange(start, end)
}

export async function addPhotoToText(description: string, file: File) {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Photo' }))
  })

  const dialog = screen.getByRole('dialog', { name: 'Add a photo' })
  const [fileInput, altInput] = dialog.querySelectorAll('input')

  if (!fileInput || !altInput) throw new Error('No fields of a photo')

  fireEvent.change(fileInput, { target: { files: [file] } })
  fireEvent.change(altInput, { target: { value: description } })

  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Add photo' }))
  })
}
