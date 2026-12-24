import { describe, expect, test } from '@jest/globals'
import { saveScrollbarWidth } from './scrollbar.utils'

describe('saveScrollbarWidth', () => {
  test.each([
    [1009, '15px'],
    [1024, '0px'],
  ])('saves what a page of %i px leaves to it', (pageWidth, saved) => {
    const root = document.documentElement

    Object.defineProperty(root, 'clientWidth', {
      configurable: true,
      value: pageWidth,
    })

    saveScrollbarWidth()

    expect(root.style.getPropertyValue('--scrollbar-width')).toBe(saved)
  })

  test('keeps the saved width while a window already locks the page', () => {
    const root = document.documentElement
    root.style.setProperty('--scrollbar-width', '15px')
    document.body.innerHTML = '<dialog open></dialog>'

    saveScrollbarWidth()

    expect(root.style.getPropertyValue('--scrollbar-width')).toBe('15px')
  })
})
