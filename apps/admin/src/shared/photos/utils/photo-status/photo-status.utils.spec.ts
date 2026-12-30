import { describe, expect, test } from '@jest/globals'
import { PhotoState } from '@/shared/graphql/generated'
import type { DraftPhoto, SavedPhoto } from '../../types'
import { toShownPhoto, toStatusText } from './photo-status.utils'

const DRAFT: DraftPhoto = {
  key: 'one',
  fileId: 'file',
  alt: 'Side',
  file: undefined,
  previewUrl: undefined,
  failure: undefined,
  isChecked: false,
}

function saved(state: PhotoState, url?: string): SavedPhoto {
  const sizes = url ? [{ url }] : []

  return { fileId: 'file', alt: 'Side', state, sizes }
}

describe('a shown photo', () => {
  test.each([
    ['SENDING', { fileId: undefined }, []],
    ['NOT_SENT', { failure: 'No.' }, []],
    ['SENT', {}, []],
    ['PROCESSING', {}, [saved(PhotoState.PENDING)]],
    ['READY', {}, [saved(PhotoState.READY, 'small')]],
    ['UNUSABLE', {}, [saved(PhotoState.FAILED)]],
  ])('is %s', (status, changes, photos) => {
    expect(toShownPhoto({ ...DRAFT, ...changes }, photos).status).toBe(status)
  })

  test('shows the picture from the computer before the processed one', () => {
    const photos = [saved(PhotoState.READY, 'small')]

    expect(toShownPhoto(DRAFT, photos).url).toBe('small')
    expect(toShownPhoto({ ...DRAFT, previewUrl: 'blob:1' }, photos).url).toBe(
      'blob:1',
    )
  })

  test('shows no picture that can not be processed', () => {
    const draft = { ...DRAFT, previewUrl: 'blob:1' }

    expect(toShownPhoto(draft, [saved(PhotoState.FAILED)]).url).toBeUndefined()
  })

  test.each([
    [{}, undefined],
    [{ alt: ' ' }, 'Enter a description.'],
    [{ fileId: undefined }, 'Wait until the photos are sent, then save.'],
    [{ failure: 'No.' }, 'This photo was not sent. Try again or remove it.'],
  ])('names what stops the save of %o after a save', (changes, problem) => {
    const draft = { ...DRAFT, ...changes }

    expect(toShownPhoto(draft, []).problem).toBeUndefined()
    expect(toShownPhoto({ ...draft, isChecked: true }, []).problem).toBe(
      problem,
    )
  })

  test.each([
    ['SENDING', 'Sending'],
    ['SENT', 'Save to add it to the product'],
    ['PROCESSING', 'Processing'],
    ['READY', undefined],
    ['NOT_SENT', undefined],
  ] as const)('says %s as %j', (status, text) => {
    expect(toStatusText(status, 'the product')).toBe(text)
  })
})
