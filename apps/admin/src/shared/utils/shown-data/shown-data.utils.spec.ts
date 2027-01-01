import { describe, expect, test } from '@jest/globals'
import { toShownData } from './shown-data.utils'

describe('toShownData', () => {
  test('gives the answer of the request', () => {
    expect(toShownData('new', 'old', undefined)).toBe('new')
  })

  test('keeps the previous answer while the next one loads', () => {
    expect(toShownData(undefined, 'old', undefined)).toBe('old')
  })

  test('gives nothing before the first answer', () => {
    expect(toShownData<string>(undefined, undefined, undefined)).toBeUndefined()
  })

  test('gives nothing after a failed request', () => {
    expect(toShownData('new', 'old', new Error('Failed'))).toBeUndefined()
  })
})
