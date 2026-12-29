import { describe, expect, test } from '@jest/globals'
import { readLastPage } from './last-page.utils'

describe('readLastPage', () => {
  test.each([
    [0, 1],
    [20, 1],
    [21, 2],
    [214, 11],
  ])('gives %i items on pages of 20 the last page %i', (total, lastPage) => {
    expect(readLastPage(total, 20)).toBe(lastPage)
  })
})
