import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { act, cleanup, render, screen } from '@testing-library/react'
import { mockTurnstile } from '@/tests/utils'

const { draw } = mockTurnstile()

const { Captcha } = await import('./captcha')

function renderCaptcha() {
  render(<Captcha ref={null} />)

  return () => draw.mock.lastCall?.[0]
}

function queryFailure() {
  return screen.queryByRole('alert')
}

describe('Captcha', () => {
  beforeEach(() => {
    jest.replaceProperty(process, 'env', {
      ...process.env,
      NEXT_PUBLIC_API_URL: 'http://localhost:4100',
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: 'test-site-key',
    })
  })

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('draws the widget with the key of the site', () => {
    const readProps = renderCaptcha()

    expect(readProps()?.siteKey).toBe('test-site-key')
    expect(queryFailure()).toBeNull()
  })

  test('says what to do when the script did not load', () => {
    const readProps = renderCaptcha()

    act(() => readProps()?.scriptOptions?.onError?.())

    expect(queryFailure()?.textContent).toContain('reload the page')
  })

  test('says that the check failed until it passes', () => {
    const readProps = renderCaptcha()

    act(() => readProps()?.onError?.('300010'))

    expect(queryFailure()).not.toBeNull()

    act(() => readProps()?.onSuccess?.('token-1'))

    expect(queryFailure()).toBeNull()
  })
})
