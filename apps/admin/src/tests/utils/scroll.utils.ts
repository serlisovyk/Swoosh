import { jest } from '@jest/globals'

export function stubScroll() {
  const scrollTo = jest.fn()

  window.scrollTo = scrollTo
  Element.prototype.scrollIntoView = () => {}

  return scrollTo
}
