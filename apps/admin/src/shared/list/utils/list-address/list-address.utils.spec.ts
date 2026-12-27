import { describe, expect, test } from '@jest/globals'
import { toListQuery } from './list-address.utils'

function change(query: string, changes: Record<string, string>) {
  return toListQuery(new URLSearchParams(query), changes)
}

describe('toListQuery', () => {
  test('sets a value and goes back to the first page', () => {
    expect(change('search=anna&page=3', { status: 'completed' })).toBe(
      'search=anna&status=completed',
    )
  })

  test('drops a value that is emptied', () => {
    expect(change('search=anna&payment=cash', { search: '' })).toBe(
      'payment=cash',
    )
  })

  test('keeps a page that is asked for', () => {
    expect(change('status=completed&page=2', { page: '3' })).toBe(
      'status=completed&page=3',
    )
  })
})
