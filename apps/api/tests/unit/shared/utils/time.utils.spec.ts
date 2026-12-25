import { describe, expect, test } from '@jest/globals'
import { days, hours, minutes, seconds, toSeconds } from '@/shared/utils'

describe('durations', () => {
  test.each([
    ['seconds', seconds(2), 2000],
    ['minutes', minutes(2), 120_000],
    ['hours', hours(2), 7_200_000],
    ['days', days(2), 172_800_000],
  ])('gives %s in milliseconds', (_unit, duration, milliseconds) => {
    expect(duration).toBe(milliseconds)
  })
})

describe('toSeconds', () => {
  test('gives a duration in seconds', () => {
    expect(toSeconds(minutes(5))).toBe(300)
  })

  test('drops the part of a second', () => {
    expect(toSeconds(1999)).toBe(1)
  })
})
