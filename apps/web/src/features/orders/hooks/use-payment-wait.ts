import { useEffect, useState } from 'react'
import { PAYMENT_CHECK_INTERVAL_MS, PAYMENT_CHECK_LIMIT } from '../constants'

export function usePaymentWait(isWaiting: boolean, check: () => Promise<void>) {
  const [checksLeft, setChecksLeft] = useState(PAYMENT_CHECK_LIMIT)

  const isChecking = isWaiting && checksLeft > 0
  const isAnswerLate = isWaiting && checksLeft === 0

  useEffect(() => {
    if (!isChecking) return

    const timer = setInterval(() => {
      if (document.hidden) return

      setChecksLeft((left) => left - 1)
      void check()
    }, PAYMENT_CHECK_INTERVAL_MS)

    return () => clearInterval(timer)
  }, [isChecking, check])

  function checkAgain() {
    setChecksLeft(PAYMENT_CHECK_LIMIT)
    void check()
  }

  return { isAnswerLate, checkAgain }
}
