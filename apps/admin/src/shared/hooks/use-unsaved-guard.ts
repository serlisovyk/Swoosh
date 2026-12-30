import { useEffect, useRef } from 'react'
import { useBlocker } from 'react-router'
import { holdUnsaved } from '../unsaved-work'
import { useQuestion } from './use-question'

export function useUnsavedGuard(hasUnsaved: boolean) {
  const allowedPathRef = useRef<string>(undefined)

  const { isAsking, ask, reply } = useQuestion()

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasUnsaved &&
      nextLocation.pathname !== allowedPathRef.current &&
      currentLocation.pathname !== nextLocation.pathname,
  )

  useEffect(() => {
    if (!hasUnsaved) return

    async function confirmLeave(path: string) {
      const isConfirmed = await ask()

      if (isConfirmed) allowedPathRef.current = path

      return isConfirmed
    }

    const release = holdUnsaved({ confirmLeave })
    const stop = (event: BeforeUnloadEvent) => event.preventDefault()

    window.addEventListener('beforeunload', stop)

    return () => {
      release()
      window.removeEventListener('beforeunload', stop)
    }
  }, [hasUnsaved, ask])

  const isBlocked = blocker.state === 'blocked'

  function leave() {
    if (isBlocked) blocker.proceed()
    else reply(true)
  }

  function stay() {
    if (isBlocked) blocker.reset()
    else reply(false)
  }

  return { isAsking: isBlocked || isAsking, leave, stay }
}
