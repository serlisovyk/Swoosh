import { useState, useSyncExternalStore } from 'react'
import { readLocalStorage, writeLocalStorage } from '@/shared/utils'
import { COOKIE_NOTICE_KEY } from '../constants'

function subscribe() {
  return () => {}
}

function readWasClosed() {
  return readLocalStorage(COOKIE_NOTICE_KEY) === 'true'
}

export function useCookieNotice() {
  const wasClosed = useSyncExternalStore(subscribe, readWasClosed, () => true)

  const [isClosedNow, setIsClosedNow] = useState(false)

  const isShown = !wasClosed && !isClosedNow

  function close() {
    writeLocalStorage(COOKIE_NOTICE_KEY, 'true')
    setIsClosedNow(true)
  }

  return { isShown, close }
}
