import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { ProductInput } from '@/modules/catalog/products'
import { seconds } from '@/shared/utils'

export const PHOTO_SOURCE =
  'https://amazon-berkeley-objects.s3.amazonaws.com/images/original'

export const CENTS_PER_DOLLAR = 100

export const STOCK_SPREAD = 9

export const COLOR_STOCK_STEP = 5

export const SIZE_STOCK_STEP = 4

export const WELL_STOCKED_SIZE = 2

export const WELL_STOCKED_EXTRA = 12

export const PICTURE_ADDRESS_PATTERN = /\(picture:(\d+)\)/g

export const DOWNLOADS_AT_ONCE = 5

export const DOWNLOAD_TIMEOUT = seconds(30)

export const SIZES_BY_GENDER: Record<ProductInput['gender'], number[]> = {
  MEN: [40, 41, 42, 43, 44, 45],
  WOMEN: [36, 37, 38, 39, 40, 41],
  KIDS: [28, 29, 30, 31, 32, 33],
  UNISEX: [37, 38, 39, 40, 41, 42, 43, 44],
}

export const COLORS = {
  white: { name: 'White', hex: '#f1f0ed' },
  black: { name: 'Black', hex: '#232428' },
  grey: { name: 'Grey', hex: '#8c8d90' },
  charcoal: { name: 'Charcoal', hex: '#45464a' },
  mauve: { name: 'Mauve', hex: '#9c8b93' },
  navy: { name: 'Navy', hex: '#2b3252' },
  darkNavy: { name: 'Dark navy', hex: '#1f2230' },
  blue: { name: 'Blue', hex: '#3f78c4' },
  brown: { name: 'Brown', hex: '#6b3a2a' },
  beige: { name: 'Beige', hex: '#cbb89d' },
  pink: { name: 'Pink', hex: '#e7b4bf' },
}

export const VIEW_TEXTS = {
  angle: 'seen at an angle',
  side: 'side view',
  pair: 'the pair',
  close: 'close view',
  back: 'seen from the back',
  front: 'seen from the front',
  sole: 'the sole',
}

export const PHOTO_FOLDER = join(tmpdir(), 'swoosh-demo-photos')
