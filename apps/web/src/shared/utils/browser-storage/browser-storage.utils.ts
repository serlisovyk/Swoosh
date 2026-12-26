import type { StorageName } from '../../types'

function createStorage(name: StorageName) {
  function read(key: string) {
    try {
      return window[name].getItem(key)
    } catch {
      return null
    }
  }

  function write(key: string, value: string) {
    try {
      window[name].setItem(key, value)
    } catch {
      return
    }
  }

  function remove(key: string) {
    try {
      window[name].removeItem(key)
    } catch {
      return
    }
  }

  return { read, write, remove }
}

export const localStore = createStorage('localStorage')

export const sessionStore = createStorage('sessionStorage')
