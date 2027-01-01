import { describe, expect, test } from '@jest/globals'
import { toPricesNote } from './prices-note.utils'

const FREE_NOTE = 'The courier is free for every order.'

describe('toPricesNote', () => {
  test.each([
    [
      '10',
      '150',
      'The courier costs $10 and is free when the items come to $150 or more.',
    ],
    [
      ' 9.5 ',
      '1200',
      'The courier costs $9.50 and is free when the items come to $1,200 or more.',
    ],
    ['0', '150', FREE_NOTE],
    ['10', '0', FREE_NOTE],
    ['0', '0.00', FREE_NOTE],
  ])('says what %j and %j give a buyer', (courierPrice, freeFrom, note) => {
    expect(toPricesNote(courierPrice, freeFrom)).toBe(note)
  })

  test.each([
    ['', '150'],
    ['10', ''],
    ['ten', '0'],
    ['0', '1,5'],
    ['10', '1000000.01'],
  ])('says nothing for %j and %j', (courierPrice, freeFrom) => {
    expect(toPricesNote(courierPrice, freeFrom)).toBeUndefined()
  })
})
