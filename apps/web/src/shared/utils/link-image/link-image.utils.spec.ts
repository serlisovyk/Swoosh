import { describe, expect, test } from '@jest/globals'
import { toLinkImage } from './link-image.utils'

const SIZES = [
  { url: 'https://files.example.com/360.webp', width: 360 },
  { url: 'https://files.example.com/1200.webp', width: 1200 },
]

describe('toLinkImage', () => {
  test('takes the largest copy of the photo', () => {
    const image = toLinkImage({ alt: 'A runner', sizes: SIZES })

    expect(image).toEqual({
      url: 'https://files.example.com/1200.webp',
      width: 1200,
      alt: 'A runner',
    })
  })

  test.each([undefined, null, { alt: 'A runner', sizes: [] }])(
    'gives nothing for %j',
    (photo) => {
      expect(toLinkImage(photo)).toBeUndefined()
    },
  )
})
