import { Activity } from 'react'
import { afterEach, describe, expect, test } from '@jest/globals'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useVisitFlag } from './use-visit-flag'

function Letter() {
  const [isSent, setIsSent] = useVisitFlag()

  return (
    <button type="button" onClick={() => setIsSent(true)}>
      {isSent ? 'Sent' : 'Send'}
    </button>
  )
}

afterEach(cleanup)

describe('useVisitFlag', () => {
  test('stays on while the page is open', () => {
    const { rerender } = render(<Letter />)

    fireEvent.click(screen.getByText('Send'))
    rerender(<Letter />)

    expect(screen.getByText('Sent')).toBeDefined()
  })

  test('is off again after the page was left', () => {
    const { rerender } = render(
      <Activity mode="visible">
        <Letter />
      </Activity>,
    )

    fireEvent.click(screen.getByText('Send'))

    expect(screen.getByText('Sent')).toBeDefined()

    rerender(
      <Activity mode="hidden">
        <Letter />
      </Activity>,
    )

    rerender(
      <Activity mode="visible">
        <Letter />
      </Activity>,
    )

    expect(screen.getByText('Send')).toBeDefined()
  })
})
