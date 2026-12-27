import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { LoadFailure } from './load-failure'

const MESSAGE = 'The orders could not be loaded.'

describe('LoadFailure', () => {
  afterEach(cleanup)

  test('announces the message', () => {
    render(<LoadFailure message={MESSAGE} />)

    expect(screen.getByRole('alert').textContent).toBe(MESSAGE)
    expect(screen.queryByRole('button')).toBeNull()
  })

  test('retries by its button', () => {
    const retry = jest.fn(async () => {})
    render(<LoadFailure message={MESSAGE} onRetry={retry} />)

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(retry).toHaveBeenCalledTimes(1)
  })

  test('has no accessibility violations', async () => {
    const { container } = render(
      <LoadFailure message={MESSAGE} onRetry={async () => {}} />,
    )

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
