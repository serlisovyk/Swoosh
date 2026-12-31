import { describe, expect, test } from '@jest/globals'
import { IMAGE_MAX_BYTES } from '../../constants'
import { checkPhotoFile } from './photo-file.utils'

const LIMIT = { owner: 'a review', max: 2 }

const PHOTO = { type: 'image/png', size: 1 }

describe('checkPhotoFile', () => {
  test.each(['image/jpeg', 'image/png', 'image/webp'])('takes %s', (type) => {
    expect(checkPhotoFile({ type, size: 1 }, 0, LIMIT)).toBeUndefined()
  })

  test('takes a file of the largest size as the last photo', () => {
    const file = { type: 'image/png', size: IMAGE_MAX_BYTES }

    expect(checkPhotoFile(file, 1, LIMIT)).toBeUndefined()
  })

  test.each(['application/pdf', 'image/gif', ''])(
    'refuses the type %j',
    (type) => {
      expect(checkPhotoFile({ type, size: 1 }, 0, LIMIT)).toBe(
        'only JPEG, PNG and WebP are taken.',
      )
    },
  )

  test('refuses an empty file', () => {
    expect(checkPhotoFile({ ...PHOTO, size: 0 }, 0, LIMIT)).toBe(
      'the file is empty.',
    )
  })

  test('refuses a file over the largest size', () => {
    const file = { ...PHOTO, size: IMAGE_MAX_BYTES + 1 }

    expect(checkPhotoFile(file, 0, LIMIT)).toBe('the file is larger than 5 MB.')
  })

  test.each([
    [{ owner: 'a review', max: 2 }, 'a review has at most 2 photos.'],
    [{ owner: 'an article', max: 20 }, 'an article has at most 20 photos.'],
    [{ owner: 'an article', max: 1 }, 'an article has at most 1 photo.'],
  ])('refuses a photo over the limit of %o', (limit, refusal) => {
    expect(checkPhotoFile(PHOTO, limit.max, limit)).toBe(refusal)
  })
})
