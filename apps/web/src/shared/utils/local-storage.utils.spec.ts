import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { readLocalStorage, writeLocalStorage } from './local-storage.utils'

function refuse(): never {
  throw new Error('The storage is blocked')
}

describe('the local storage', () => {
  afterEach(() => {
    jest.restoreAllMocks()
    localStorage.clear()
  })

  test('gives back what was written', () => {
    writeLocalStorage('size', '42')

    expect(readLocalStorage('size')).toBe('42')
  })

  test('gives null for a key that was never written', () => {
    expect(readLocalStorage('size')).toBeNull()
  })

  test('does not throw when the browser blocks it', () => {
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(refuse)
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(refuse)

    expect(() => writeLocalStorage('size', '42')).not.toThrow()
    expect(readLocalStorage('size')).toBeNull()
  })
})
