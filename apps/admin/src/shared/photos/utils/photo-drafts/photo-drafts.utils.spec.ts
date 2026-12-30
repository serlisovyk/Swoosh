import { describe, expect, test } from '@jest/globals'
import { PhotoState } from '@/shared/graphql/generated'
import type { DraftPhoto, SavedPhoto } from '../../types'
import {
  expirePhotos,
  followSaved,
  isSameList,
  movePhoto,
  toDraft,
  toPhotoInput,
} from './photo-drafts.utils'

function saved(fileId: string, alt = fileId): SavedPhoto {
  return { fileId, alt, state: PhotoState.READY, sizes: [] }
}

function added(key: string, changes: Partial<DraftPhoto> = {}): DraftPhoto {
  return {
    key,
    fileId: undefined,
    alt: '',
    file: new File(['picture'], `${key}.png`),
    previewUrl: `blob:${key}`,
    failure: undefined,
    isChecked: false,
    ...changes,
  }
}

function toKeys(drafts: DraftPhoto[]) {
  return drafts.map(({ key }) => key)
}

const FIRST = saved('first')
const SECOND = saved('second')
const DRAFTS = [toDraft(FIRST), toDraft(SECOND)]

describe('photo drafts', () => {
  test('sends the whole list in order, with trimmed descriptions', () => {
    const drafts = [toDraft(saved('second', ' Side '))]

    expect(toPhotoInput(drafts)).toEqual([{ fileId: 'second', alt: 'Side' }])
    expect(toPhotoInput([])).toEqual([])
  })

  test.each([
    ['the same list', DRAFTS, true],
    ['another order', DRAFTS.toReversed(), false],
    ['a removed photo', DRAFTS.slice(1), false],
    ['a file still being sent', [...DRAFTS, added('third')], false],
    [
      'a changed description',
      [toDraft(saved('first', 'Side')), toDraft(SECOND)],
      false,
    ],
    [
      'spaces around a description',
      [toDraft(saved('first', ' first ')), toDraft(SECOND)],
      true,
    ],
  ])('compares the saved list with %s', (_case, drafts, isSame) => {
    expect(isSameList(drafts, [FIRST, SECOND])).toBe(isSame)
  })

  test('moves a photo to another place', () => {
    expect(toKeys(movePhoto(DRAFTS, 'second', 0))).toEqual(['second', 'first'])
    expect(toKeys(movePhoto(DRAFTS, 'first', 1))).toEqual(['second', 'first'])
  })

  test('follows a newer saved list while nothing was changed', () => {
    const next = [SECOND, saved('third')]

    expect(toKeys(followSaved(DRAFTS, [FIRST, SECOND], next))).toEqual([
      'second',
      'third',
    ])
  })

  test('keeps the preview of a photo that stays', () => {
    const drafts = [added('one', { fileId: 'first', alt: 'first' })]

    const [followed] = followSaved(drafts, [FIRST], [FIRST])

    expect(followed?.previewUrl).toBe('blob:one')
  })

  test('keeps a changed list', () => {
    const drafts = [...DRAFTS, added('third')]

    expect(followSaved(drafts, [FIRST, SECOND], [FIRST])).toBe(drafts)
  })

  test('turns the sent files that are not saved into not sent', () => {
    const drafts = [
      toDraft(FIRST),
      added('new', { fileId: 'new-file' }),
      added('sending'),
    ]

    const [kept, expired, sending] = expirePhotos(drafts, [FIRST])

    expect(kept?.failure).toBeUndefined()
    expect(expired?.fileId).toBeUndefined()
    expect(expired?.failure).toBe('This file waited too long.')
    expect(expired?.isChecked).toBe(true)
    expect(sending?.failure).toBeUndefined()
  })
})
