import { describe, expect, test } from '@jest/globals'
import { RUNNER_PHOTO_SIZES } from '@/tests/constants'
import { pickPhotoUrl } from './pick-photo-url.utils'

describe('pickPhotoUrl', () => {
  test.each([
    [360, 'http://localhost:8334/runner-360.webp'],
    [361, 'http://localhost:8334/runner-768.webp'],
    [1920, 'http://localhost:8334/runner-1920.webp'],
  ])('gives the smallest copy that covers %d pixels', (width, url) => {
    expect(pickPhotoUrl(RUNNER_PHOTO_SIZES, width)).toBe(url)
  })

  test('gives the largest copy when none is wide enough', () => {
    expect(pickPhotoUrl(RUNNER_PHOTO_SIZES, 3840)).toBe(
      'http://localhost:8334/runner-1920.webp',
    )
  })

  test('gives nothing without copies', () => {
    expect(pickPhotoUrl([], 360)).toBeUndefined()
  })
})
