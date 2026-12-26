import sharp from 'sharp'
import { TEST_PICTURE } from './test-picture.constants'

export function drawTestPicture(): Promise<Buffer<ArrayBuffer>> {
  return sharp({ create: TEST_PICTURE }).jpeg().toBuffer()
}
