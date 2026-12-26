import { useImperativeHandle, type Ref } from 'react'
import { jest } from '@jest/globals'
import type { TurnstileProps } from '@marsidev/react-turnstile'

interface TurnstileStubProps extends TurnstileProps {
  ref: Ref<unknown>
}

export function mockTurnstile() {
  const getResponse = jest.fn<() => string | undefined>(() => 'token-1')
  const reset = jest.fn()
  const draw = jest.fn<(props: TurnstileProps) => void>()

  function Turnstile({ ref, ...props }: TurnstileStubProps) {
    useImperativeHandle(ref, () => ({ getResponse, reset }))
    draw(props)

    return <div />
  }

  jest.unstable_mockModule('@marsidev/react-turnstile', () => ({ Turnstile }))

  return { getResponse, reset, draw }
}
