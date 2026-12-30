import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { addPhotoFiles, toFullMessage } from './photo-files.utils'

const SUBJECT = { owner: 'a product', name: 'the product', max: 2 }

function file(name: string, type = 'image/png', size = 1) {
  return new File([new Uint8Array(size)], name, { type })
}

describe('files of photos', () => {
  let count = 0

  beforeEach(() => {
    URL.createObjectURL = jest.fn(() => `blob:${(count += 1)}`)
  })

  afterEach(() => void (count = 0))

  test('takes the good files and names the refused ones', () => {
    const files = [file('boots.gif', 'image/gif'), file('side.png')]

    const { photos, refusals } = addPhotoFiles([], files, SUBJECT)

    expect(photos).toEqual([
      expect.objectContaining({
        key: 'blob:1',
        previewUrl: 'blob:1',
        alt: '',
        file: files[1],
        fileId: undefined,
      }),
    ])
    expect(refusals).toEqual(['boots.gif: only JPEG, PNG and WebP are taken.'])
  })

  test('takes no more than there is place for', () => {
    const [first] = addPhotoFiles([], [file('one.png')], SUBJECT).photos

    const { photos, refusals } = addPhotoFiles(
      first ? [first] : [],
      [file('two.png'), file('three.png')],
      SUBJECT,
    )

    expect(photos).toHaveLength(1)
    expect(refusals).toEqual(['three.png: a product has at most 2 photos.'])
  })

  test('names the limit in a sentence', () => {
    expect(toFullMessage(SUBJECT)).toBe('A product has at most 2 photos.')
  })
})
