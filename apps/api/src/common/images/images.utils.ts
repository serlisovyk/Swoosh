import sharp, { type Sharp } from 'sharp'
import { IMAGE_PIXELS_MAX, IMAGE_WIDTHS } from './images.constants'
import type { ImageSize } from './images.types'

export async function toImageSizes(bytes: Uint8Array): Promise<ImageSize[]> {
  const image = sharp(bytes, {
    failOn: 'error',
    limitInputPixels: IMAGE_PIXELS_MAX,
  }).autoOrient()

  return Promise.all(
    IMAGE_WIDTHS.map((targetWidth) => resize(image.clone(), targetWidth)),
  )
}

async function resize(image: Sharp, targetWidth: number): Promise<ImageSize> {
  const { data, info } = await image
    .resize({ width: targetWidth, withoutEnlargement: true })
    .webp()
    .toBuffer({ resolveWithObject: true })

  return { targetWidth, width: info.width, height: info.height, bytes: data }
}
