import sharp from 'sharp'

export function createPicture(width: number, height: number): Promise<Buffer> {
  const create = { width, height, channels: 3, background: 'red' } as const

  return sharp({ create }).png().toBuffer()
}

export function createCameraPicture(
  width: number,
  height: number,
): Promise<Buffer> {
  const create = { width, height, channels: 3, background: 'red' } as const

  return sharp({ create })
    .withExif({
      IFD0: { Copyright: 'A person' },
      IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '50/1 27/1 0/1' },
    })
    .withMetadata({ orientation: 6 })
    .jpeg()
    .toBuffer()
}

export async function createDirtyPicture(
  width: number,
  height: number,
): Promise<Buffer> {
  const jpeg = await sharp(await createPicture(width, height))
    .jpeg()
    .toBuffer()

  const scanStart = jpeg.indexOf(Buffer.from('ffda', 'hex'))

  return Buffer.concat([
    jpeg.subarray(0, scanStart),
    Buffer.alloc(4),
    jpeg.subarray(scanStart),
  ])
}

export async function createCutPicture(
  width: number,
  height: number,
): Promise<Buffer> {
  const jpeg = await sharp(await createPicture(width, height))
    .jpeg()
    .toBuffer()

  return jpeg.subarray(0, jpeg.length / 2)
}
