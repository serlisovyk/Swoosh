import { describe, expect, test } from '@jest/globals'
import { joinClassNames } from './class-names.utils'

describe('joinClassNames', () => {
  test('joins the names in their order', () => {
    expect(joinClassNames('button', 'black', 'wide')).toBe('button black wide')
  })

  test('leaves out what is missing or empty', () => {
    expect(joinClassNames('button', undefined, '')).toBe('button')
  })

  test('gives an empty string for no names', () => {
    expect(joinClassNames()).toBe('')
  })
})
