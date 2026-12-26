import { useLayoutEffect, useState } from 'react'

export function useVisitFlag() {
  const [isOn, setIsOn] = useState(false)

  useLayoutEffect(() => () => setIsOn(false), [])

  return [isOn, setIsOn] as const
}
