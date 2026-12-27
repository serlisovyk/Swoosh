import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import GlobalErrorPage from './global-error'

describe('GlobalErrorPage', () => {
  test('is shown without the session and the connection to the API', () => {
    render(
      <GlobalErrorPage
        error={new Error('Broken')}
        reset={jest.fn()}
        retry={jest.fn()}
      />,
      { container: document },
    )

    const heading = screen.getByRole('heading', { level: 1 })
    const link = screen.getByRole('link', { name: 'Home page' })

    expect(heading.textContent).toBe('Something went wrong')
    expect(link.getAttribute('href')).toBe('/')
  })
})
