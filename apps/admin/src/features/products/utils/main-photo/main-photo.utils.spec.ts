import { describe, expect, test } from '@jest/globals'
import type { SizedPhoto } from '../../types'
import { findMainPhoto } from './main-photo.utils'

describe('findMainPhoto', () => {
  test('takes the first photo that has its sizes', () => {
    const waiting = { sizes: [] }
    const ready = { sizes: [{ url: 'trail.webp' }] }
    const later = { sizes: [{ url: 'side.webp' }] }

    expect(findMainPhoto([waiting, ready, later])).toBe(ready)
  })

  test('takes nothing while no photo has sizes', () => {
    const waiting: SizedPhoto = { sizes: [] }
    const none: SizedPhoto[] = []

    expect(findMainPhoto([waiting])).toBeUndefined()
    expect(findMainPhoto(none)).toBeUndefined()
  })
})
