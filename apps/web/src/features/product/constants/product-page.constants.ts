import { ERROR_CODE } from '@swoosh/shared'

export const NO_PRODUCT_CODES: string[] = [
  ERROR_CODE.NOT_FOUND,
  ERROR_CODE.VALIDATION_FAILED,
]

export const PAGE_PHOTO_SIZES = {
  LARGE: '(width >= 1200px) 671px, (width >= 768px) 45vw, 100vw',
  SMALL: '(width >= 1200px) 326px, (width >= 768px) 23vw, 28vw',
}
