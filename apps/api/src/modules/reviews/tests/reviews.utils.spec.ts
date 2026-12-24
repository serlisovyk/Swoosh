import { describe, expect, test } from '@jest/globals'
import { toShortName } from '../reviews.utils'

describe('toShortName', () => {
  test.each([
    ['Сергей Лисовик', 'Сергей Л.'],
    ['  сергей   лисовик  ', 'сергей Л.'],
    ['Иван Петрович Сидоров', 'Иван С.'],
    ['Сергей\u00a0Лисовик', 'Сергей Л.'],
    ['Сергей', 'Сергей'],
    ['   ', null],
    [null, null],
  ])('shows %j as %j', (name, shown) => {
    expect(toShortName(name)).toBe(shown)
  })
})
