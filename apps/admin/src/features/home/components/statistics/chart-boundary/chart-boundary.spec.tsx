import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { cleanup, render, screen } from '@testing-library/react'
import { ChartBoundary } from './chart-boundary'

function BrokenChart(): never {
  throw new Error('Broken on purpose')
}

describe('ChartBoundary', () => {
  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('puts its fallback where a chart failed', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {})

    render(
      <ChartBoundary fallback={<p>Numbers alone</p>}>
        <BrokenChart />
      </ChartBoundary>,
    )

    expect(screen.getByText('Numbers alone')).toBeDefined()
  })
})
