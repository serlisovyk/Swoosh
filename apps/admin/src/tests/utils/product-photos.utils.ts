import { jest } from '@jest/globals'
import { act, fireEvent, screen, within } from '@testing-library/react'
import type { ProductDetails } from '@/features/products/types'
import { PhotoState } from '@/shared/graphql/generated'

type Photo = ProductDetails['photos'][number]

export const STORAGE_URL = 'http://storage.test'

export function createSavedPhoto(
  fileId: string,
  changes: Partial<Photo> = {},
): Photo {
  return {
    __typename: 'ProductPhoto',
    fileId,
    alt: fileId,
    state: PhotoState.READY,
    sizes: [{ __typename: 'PhotoSize', url: `${STORAGE_URL}/${fileId}.webp` }],
    ...changes,
  }
}

export function stubPreviews() {
  let count = 0

  const createUrl = jest.fn(() => `blob:preview-${(count += 1)}`)
  const revokeUrl = jest.fn<(url: string) => void>()

  URL.createObjectURL = createUrl
  URL.revokeObjectURL = revokeUrl

  return { createUrl, revokeUrl }
}

export function stubStorage() {
  const answerOfApi = jest.mocked(globalThis.fetch).getMockImplementation()
  const put = jest.fn<(url: string) => Response | Promise<Response>>()

  put.mockImplementation(() => new Response())
  jest.mocked(globalThis.fetch).mockImplementation(async (input, init) => {
    if (init?.method === 'PUT')
      return put(new Request(input, { method: init.method }).url)

    return answerOfApi?.(input, init) ?? new Response()
  })

  return put
}

export function createImageFile(name: string, type = 'image/png', size = 1) {
  return new File([new Uint8Array(size)], name, { type })
}

export async function chooseFiles(...files: File[]) {
  const input = screen.getByLabelText('Photo files')

  await act(async () => void fireEvent.change(input, { target: { files } }))
}

export async function dropFiles(target: Element, ...files: File[]) {
  const dataTransfer = { files, types: ['Files'] }

  await act(async () => void fireEvent.drop(target, { dataTransfer }))
}

export function getPhotoLines() {
  const list = screen.queryByRole('list', { name: 'Photos' })

  if (!list) return []

  return within(list).getAllByRole('listitem')
}

export function getDescriptions() {
  return screen
    .queryAllByRole<HTMLInputElement>('textbox', {
      name: /^Description of photo/,
    })
    .map(({ value }) => value)
}

export function describePhoto(place: number, text: string) {
  const name = `Description of photo ${place}`

  fireEvent.change(screen.getByRole('textbox', { name }), {
    target: { value: text },
  })
}

export function getPicture(place: number) {
  return getPhotoLines()[place - 1]?.querySelector('img')?.getAttribute('src')
}
