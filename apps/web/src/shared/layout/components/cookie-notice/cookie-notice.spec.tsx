import { renderToStaticMarkup } from 'react-dom/server.node'
import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { mockPathname } from '@/tests/utils'

mockPathname()

const { CookieNotice } = await import('./cookie-notice')

function queryNotice() {
  return screen.queryByRole('region', { name: 'This site uses cookies' })
}

function refuse(): never {
  throw new Error('The storage is blocked')
}

describe('CookieNotice', () => {
  afterEach(() => {
    jest.restoreAllMocks()
    localStorage.clear()
  })

  test('is shown to a first visitor with a link to the privacy policy', () => {
    render(<CookieNotice />)

    const link = screen.getByRole('link', { name: 'Read our privacy policy' })

    expect(queryNotice()).not.toBeNull()
    expect(link.getAttribute('href')).toBe('/privacy')
  })

  test('goes away with its button and does not come back', () => {
    const { unmount } = render(<CookieNotice />)

    fireEvent.click(screen.getByRole('button', { name: 'Accept and close' }))

    expect(queryNotice()).toBeNull()

    unmount()

    render(<CookieNotice />)

    expect(queryNotice()).toBeNull()
  })

  test('is not rendered on the server', () => {
    const html = renderToStaticMarkup(<CookieNotice />)

    expect(html).toBe('')
  })

  test('can still be closed when the storage throws', () => {
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(refuse)
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(refuse)

    render(<CookieNotice />)

    fireEvent.click(screen.getByRole('button', { name: 'Accept and close' }))

    expect(queryNotice()).toBeNull()
  })
})
