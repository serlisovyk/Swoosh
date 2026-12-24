import { describe, expect, test } from '@jest/globals'
import sharp from 'sharp'
import { toImageSizes } from '@/common/images/images.utils'
import {
  createCameraPicture,
  createCutPicture,
  createDirtyPicture,
  createPicture,
} from '@tests/support/utils/image.utils'

async function findSizes(bytes: Buffer): Promise<object[]> {
  const sizes = await toImageSizes(bytes)

  return sizes.map(({ targetWidth, width, height }) => ({
    targetWidth,
    width,
    height,
  }))
}

describe('toImageSizes', () => {
  test('makes three widths in WebP', async () => {
    const picture = await createPicture(2000, 1000)

    expect(await findSizes(picture)).toEqual([
      { targetWidth: 360, width: 360, height: 180 },
      { targetWidth: 768, width: 768, height: 384 },
      { targetWidth: 1920, width: 1920, height: 960 },
    ])

    const [size] = await toImageSizes(picture)
    const { format } = await sharp(size?.bytes).metadata()

    expect(format).toBe('webp')
  })

  test('never enlarges a picture', async () => {
    const picture = await createPicture(500, 250)

    expect(await findSizes(picture)).toEqual([
      { targetWidth: 360, width: 360, height: 180 },
      { targetWidth: 768, width: 500, height: 250 },
      { targetWidth: 1920, width: 500, height: 250 },
    ])
  })

  test('turns a picture as the camera says and drops the data of the shot', async () => {
    const picture = await createCameraPicture(800, 400)
    const original = await sharp(picture).metadata()

    const [size] = await toImageSizes(picture)
    const made = await sharp(size?.bytes).metadata()

    expect(original.exif?.toString('latin1')).toContain('A person')
    expect(original.orientation).toBe(6)
    expect([size?.width, size?.height]).toEqual([360, 720])
    expect(made.exif).toBeUndefined()
    expect(made.xmp).toBeUndefined()
    expect(made.orientation).toBeUndefined()
  })

  test('takes a picture with stray bytes, as some cameras write it', async () => {
    const picture = await createDirtyPicture(800, 400)

    expect(await findSizes(picture)).toHaveLength(3)
  })

  test('takes a picture of a 50 megapixel phone', async () => {
    const picture = await createPicture(8160, 6144)

    expect(await findSizes(picture)).toHaveLength(3)
  })

  test.each([
    ['bytes that are no picture', () => Promise.resolve(Buffer.from('text'))],
    [
      'a PNG that is cut short',
      async () => (await createPicture(2000, 1000)).subarray(0, 200),
    ],
    ['a JPEG that is cut short', () => createCutPicture(2000, 1000)],
    ['a picture of too many pixels', () => createPicture(8000, 8000)],
  ])('refuses %s', async (_, create) => {
    await expect(toImageSizes(await create())).rejects.toThrow(Error)
  })
})
