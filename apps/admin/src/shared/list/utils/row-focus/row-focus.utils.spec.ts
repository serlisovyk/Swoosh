import { afterEach, beforeEach, describe, expect, test } from '@jest/globals'
import { focusNeighbour } from './row-focus.utils'

const ROWS = [{ id: 'first' }, { id: 'second' }, { id: 'third' }]

function toButtonId(id: string) {
  return `row-${id}`
}

function addButton(id: string) {
  const button = document.createElement('button')

  button.id = id
  document.body.append(button)
}

describe('focusNeighbour', () => {
  beforeEach(() => {
    ROWS.forEach(({ id }) => addButton(toButtonId(id)))
    addButton('fallback')
  })

  afterEach(() => document.body.replaceChildren())

  test.each([
    ['the next row', 'second', 'row-third'],
    ['the previous row at the end', 'third', 'row-second'],
  ])('goes to %s', (_, removedId, focusedId) => {
    focusNeighbour(ROWS, removedId, toButtonId, 'fallback')

    expect(document.activeElement?.id).toBe(focusedId)
  })

  test('goes to the fallback when no row is left', () => {
    focusNeighbour([{ id: 'first' }], 'first', toButtonId, 'fallback')

    expect(document.activeElement?.id).toBe('fallback')
  })
})
