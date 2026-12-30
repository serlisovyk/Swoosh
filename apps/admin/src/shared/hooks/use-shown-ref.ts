import { useEffect, useRef } from 'react'

export function useShownRef() {
  const isShownRef = useRef(false)

  useEffect(() => {
    isShownRef.current = true

    return () => {
      isShownRef.current = false
    }
  }, [])

  return isShownRef
}
