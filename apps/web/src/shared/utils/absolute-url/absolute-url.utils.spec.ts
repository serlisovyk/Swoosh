import { describe, expect, test } from '@jest/globals'
import { toAbsoluteUrl } from './absolute-url.utils'

describe('toAbsoluteUrl', () => {
  test.each([
    ['/', 'http://localhost:3100/'],
    [
      '/catalog?category=sneakers',
      'http://localhost:3100/catalog?category=sneakers',
    ],
    ['https://files.example.com/a.webp', 'https://files.example.com/a.webp'],
  ])('writes %s as %s', (path, url) => {
    expect(toAbsoluteUrl(path)).toBe(url)
  })
})
