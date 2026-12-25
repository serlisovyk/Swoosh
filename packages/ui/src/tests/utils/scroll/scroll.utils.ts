import { jest } from '@jest/globals'

export function installScrollStubs() {
  const scrollIntoView = jest.fn<Element['scrollIntoView']>()

  Element.prototype.scrollIntoView = scrollIntoView

  return scrollIntoView
}
