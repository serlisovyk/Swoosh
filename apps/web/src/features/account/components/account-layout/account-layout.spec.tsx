import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import type { Session } from '@/shared/session/types'
import { LOADING, LOGGED_IN, UNAVAILABLE } from '@/tests/constants'
import { createSessionWrapper, mockRouterReplace } from '@/tests/utils'

const replace = mockRouterReplace()

const { AccountLayout } = await import('./account-layout')

const readOrders = jest.fn()

function Orders() {
  readOrders()

  return <p>Orders of the person</p>
}

function renderLayout(session?: Session) {
  render(
    <AccountLayout>
      <Orders />
    </AccountLayout>,
    { wrapper: createSessionWrapper(session) },
  )
}

describe('AccountLayout', () => {
  beforeEach(() => {
    replace.mockClear()
    readOrders.mockClear()
    window.history.replaceState(null, '', '/account/orders?page=2')
  })

  test.each([
    ['loading', LOADING],
    ['logged in', LOGGED_IN],
    ['unavailable', UNAVAILABLE],
  ])('has the title while the session is %s', (_state, session) => {
    renderLayout(session)

    const heading = screen.getByRole('heading', { level: 1 })

    expect(heading.textContent).toBe('Account')
  })

  test('shows a placeholder before the answer and asks for nothing', () => {
    renderLayout(LOADING)

    expect(
      screen.getByRole('region', { name: 'Loading account' }),
    ).toBeDefined()
    expect(readOrders).not.toHaveBeenCalled()
    expect(replace).not.toHaveBeenCalled()
  })

  test('sends a guest to sign in and back, and asks for nothing', () => {
    renderLayout()

    expect(replace.mock.calls).toEqual([
      ['/sign-in?returnTo=%2Faccount%2Forders%3Fpage%3D2'],
    ])
    expect(readOrders).not.toHaveBeenCalled()
  })

  test('shows the page to a signed-in person', () => {
    renderLayout(LOGGED_IN)

    expect(screen.getByText('Orders of the person')).toBeDefined()
    expect(replace).not.toHaveBeenCalled()
  })

  test('says why the account cannot be shown and tries again', () => {
    const retry = jest.fn<() => Promise<void>>(() => Promise.resolve())
    renderLayout({ ...UNAVAILABLE, retry })

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(screen.getByRole('alert').textContent).toBe(
      'The shop cannot be reached.',
    )
    expect(retry).toHaveBeenCalledTimes(1)
    expect(readOrders).not.toHaveBeenCalled()
    expect(replace).not.toHaveBeenCalled()
  })
})
