import { useEffect, useRef, useState } from 'react'
import { useChangeCartItemMutation } from '../queries'
import { QUANTITY_PAUSE_MS } from '../constants'
import type { CartLine } from '../types'

export function useLineQuantity({ sizeId, quantity }: CartLine) {
  const { changeQuantity } = useChangeCartItemMutation()

  const [chosenQuantity, setChosenQuantity] = useState<number>()

  const lastChoice = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const sendWaiting = useRef<() => void>(undefined)

  useEffect(() => {
    const sendNow = () => sendWaiting.current?.()

    window.addEventListener('pagehide', sendNow)

    return () => {
      window.removeEventListener('pagehide', sendNow)
      sendNow()
    }
  }, [])

  async function send(nextQuantity: number, choice: number) {
    await changeQuantity({ sizeId, quantity: nextQuantity })

    if (choice === lastChoice.current) setChosenQuantity(undefined)
  }

  function chooseQuantity(nextQuantity: number) {
    const choice = lastChoice.current + 1

    function sendNow() {
      clearTimeout(timer.current)
      sendWaiting.current = undefined
      void send(nextQuantity, choice)
    }

    lastChoice.current = choice
    sendWaiting.current = sendNow
    clearTimeout(timer.current)
    timer.current = setTimeout(sendNow, QUANTITY_PAUSE_MS)
    setChosenQuantity(nextQuantity)
  }

  return { shownQuantity: chosenQuantity ?? quantity, chooseQuantity }
}
