import { describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'

jest.unstable_mockModule('next/link', () => ({ default: () => undefined }))

const { ErrorScreen } = await import('./error-screen')

describe('ErrorScreen', () => {
  test('says that something went wrong and links home past the router', () => {
    render(<ErrorScreen onRetry={jest.fn()} />)

    const heading = screen.getByRole('heading', { level: 1 })
    const link = screen.getByRole('link', { name: 'Home page' })

    expect(heading.textContent).toBe('Something went wrong')
    expect(link.getAttribute('href')).toBe('/')
  })

  test('tries the page again on the button', () => {
    const handleRetry = jest.fn()

    render(<ErrorScreen onRetry={handleRetry} />)

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(handleRetry).toHaveBeenCalledTimes(1)
  })
})
