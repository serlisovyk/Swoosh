import { describe, expect, test } from '@jest/globals'
import { PAGE_GAP } from '@ui/constants'
import { getNearbyPages, getPageSlots } from '.'

describe('getPageSlots', () => {
  test.each([
    [1, 2, [1, 2]],
    [4, 7, [1, 2, 3, 4, 5, 6, 7]],
    [1, 50, [1, 2, 3, 4, 5, PAGE_GAP.END, 50]],
    [4, 50, [1, 2, 3, 4, 5, PAGE_GAP.END, 50]],
    [5, 50, [1, PAGE_GAP.START, 4, 5, 6, PAGE_GAP.END, 50]],
    [46, 50, [1, PAGE_GAP.START, 45, 46, 47, PAGE_GAP.END, 50]],
    [47, 50, [1, PAGE_GAP.START, 46, 47, 48, 49, 50]],
    [50, 50, [1, PAGE_GAP.START, 46, 47, 48, 49, 50]],
    [99, 8, [1, PAGE_GAP.START, 4, 5, 6, 7, 8]],
  ])('lays out page %i of %i', (currentPage, totalPages, slots) => {
    expect(getPageSlots(currentPage, totalPages)).toEqual(slots)
  })

  test.each([0, 1])('shows nothing when there are %i pages', (totalPages) => {
    expect(getPageSlots(1, totalPages)).toEqual([])
  })
})

describe('getNearbyPages', () => {
  test.each([
    [1, 50, [1, 2, 3]],
    [10, 50, [9, 10, 11]],
    [50, 50, [48, 49, 50]],
    [99, 50, [48, 49, 50]],
    [2, 2, [1, 2]],
  ])('keeps around page %i of %i', (currentPage, totalPages, pages) => {
    expect(getNearbyPages(currentPage, totalPages)).toEqual(pages)
  })
})
