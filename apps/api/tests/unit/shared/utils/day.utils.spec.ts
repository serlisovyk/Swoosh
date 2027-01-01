import { describe, expect, test } from '@jest/globals'
import { toDayStart } from '@/shared/utils'

describe('toDayStart', () => {
  test.each([
    ['2026-05-10T00:00:00.000Z', '2026-05-10T00:00:00.000Z'],
    ['2026-05-10T23:59:59.999Z', '2026-05-10T00:00:00.000Z'],
    ['2026-05-10T02:00:00.000+03:00', '2026-05-09T00:00:00.000Z'],
  ])('starts the day of %s at midnight UTC', (moment, start) => {
    expect(toDayStart(new Date(moment))).toEqual(new Date(start))
  })
})
