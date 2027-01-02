import { describe, expect, test } from '@jest/globals'
import { getPanelId, getTabId, getTabIndexForKey } from '.'

describe('getTabIndexForKey', () => {
  test.each([
    ['ArrowRight', 0, 1],
    ['ArrowRight', 2, 0],
    ['ArrowLeft', 2, 1],
    ['ArrowLeft', 0, 2],
    ['Home', 2, 0],
    ['End', 0, 2],
  ])('%s on tab %i of three leads to tab %i', (key, index, expected) => {
    expect(getTabIndexForKey(key, index, 3)).toBe(expected)
  })

  test.each(['ArrowDown', 'Enter', 'a'])('leaves %s alone', (key) => {
    expect(getTabIndexForKey(key, 0, 3)).toBeUndefined()
  })
})

describe('getTabId and getPanelId', () => {
  test('name a tab and its panel apart', () => {
    expect(getTabId('base', 'care')).toBe('base-tab-care')
    expect(getPanelId('base', 'care')).toBe('base-panel-care')
  })
})
