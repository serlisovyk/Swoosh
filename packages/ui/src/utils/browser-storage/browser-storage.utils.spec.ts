import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { localStore, sessionStore } from './browser-storage.utils'

function refuse(): never {
  throw new Error('The storage is blocked')
}

describe.each([
  { name: 'localStorage' as const, store: localStore },
  { name: 'sessionStorage' as const, store: sessionStore },
])('the store over $name', ({ name, store }) => {
  afterEach(() => {
    jest.restoreAllMocks()
    localStorage.clear()
    sessionStorage.clear()
  })

  test('gives back what was written until it is removed', () => {
    store.write('size', '42')

    expect(store.read('size')).toBe('42')
    expect(window[name].getItem('size')).toBe('42')

    store.remove('size')

    expect(store.read('size')).toBeNull()
  })

  test('gives null for a key that was never written', () => {
    expect(store.read('size')).toBeNull()
  })

  test('does not throw when the browser blocks it', () => {
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(refuse)
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(refuse)
    jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(refuse)

    expect(() => store.write('size', '42')).not.toThrow()
    expect(() => store.remove('size')).not.toThrow()
    expect(store.read('size')).toBeNull()
  })
})
