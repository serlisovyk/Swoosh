import { useState } from 'react'

export function useQuestion() {
  const [answer, setAnswer] = useState<(isConfirmed: boolean) => void>()

  function ask(): Promise<boolean> {
    return new Promise((resolve) => setAnswer(() => resolve))
  }

  function reply(isConfirmed: boolean) {
    answer?.(isConfirmed)
    setAnswer(undefined)
  }

  return { isAsking: Boolean(answer), ask, reply }
}
