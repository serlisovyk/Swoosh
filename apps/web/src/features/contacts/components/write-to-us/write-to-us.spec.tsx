import { use } from 'react'
import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'

const UNFINISHED = new Promise<never>(() => {})

jest.unstable_mockModule('./direct-contacts', () => ({
  DirectContacts: () => use(UNFINISHED),
}))

const { WriteToUs } = await import('./write-to-us')

describe('WriteToUs', () => {
  test('leads to the contacts page before the API answers', () => {
    const { container } = render(<WriteToUs />)

    const link = screen.getByRole('link', { name: 'contacts page' })

    expect(container.textContent).toBe('write to us from the contacts page')
    expect(link.getAttribute('href')).toBe('/contacts')
  })
})
