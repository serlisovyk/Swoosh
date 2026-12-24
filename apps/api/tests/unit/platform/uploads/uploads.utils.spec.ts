import { describe, expect, test } from '@jest/globals'
import { detectImageType } from '@/modules/platform/uploads/uploads.utils'
import {
  HTML_FILE,
  JPEG_FILE,
  PNG_FILE,
  WEBP_FILE,
} from '@tests/support/utils/sample-files.constants'

describe('detectImageType', () => {
  test.each([
    ['image/jpeg', JPEG_FILE],
    ['image/png', PNG_FILE],
    ['image/webp', WEBP_FILE],
  ])('knows %s by its first bytes', (type, bytes) => {
    expect(detectImageType(bytes)).toBe(type)
  })

  test.each([
    ['a page', HTML_FILE],
    ['an SVG picture', new TextEncoder().encode('<svg xmlns="">')],
    ['another RIFF file', new TextEncoder().encode('RIFF0000WAVEfmt ')],
    ['a part of a signature', PNG_FILE.subarray(0, 4)],
    ['nothing', new Uint8Array()],
  ])('gives nothing for %s', (_, bytes) => {
    expect(detectImageType(bytes)).toBeUndefined()
  })
})
