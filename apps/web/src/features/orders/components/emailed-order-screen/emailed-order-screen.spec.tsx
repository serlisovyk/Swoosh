import { afterEach, describe, expect, test } from '@jest/globals'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { PICKUP_ORDER } from '@/tests/constants'
import type { ApiAnswer } from '@/tests/types'
import {
  createApiClient,
  createRefusal,
  createSessionWrapper,
  mockPathname,
} from '@/tests/utils'

mockPathname()

const { EmailedOrderScreen } = await import('./emailed-order-screen')

const ORDER_ANSWER = { data: { orderByToken: PICKUP_ORDER } }

function renderScreen(answer: ApiAnswer, search = '?token=secret') {
  window.history.replaceState(null, '', `/order${search}`)

  const api = createApiClient()
  api.answer.mockReturnValueOnce(answer)

  render(<EmailedOrderScreen />, {
    wrapper: createSessionWrapper(undefined, api),
  })

  return api
}

describe('EmailedOrderScreen', () => {
  afterEach(() => {
    cleanup()
    localStorage.clear()
    sessionStorage.clear()
  })

  test('shows the order of the token in the address', async () => {
    const { request } = renderScreen(ORDER_ANSWER)

    const heading = await screen.findByRole('heading', { level: 1 })

    expect(heading.textContent).toBe('Order #10011')
    expect(screen.getByRole('table')).toBeDefined()
    expect(screen.getByRole('region', { name: 'Recipient' })).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Back to orders' })).toBeNull()
    expect(request).toHaveBeenCalledWith(
      { input: { token: 'secret' } },
      undefined,
    )
    expect(localStorage.length + sessionStorage.length).toBe(0)
  })

  test('says that a sent pickup is ready in the shop', async () => {
    renderScreen({
      data: { orderByToken: { ...PICKUP_ORDER, status: 'SENT' } },
    })

    expect(await screen.findByText('Ready for pickup')).toBeDefined()
    expect(screen.getByText('Daily from 10 AM to 6 PM')).toBeDefined()
  })

  test.each([
    ['unknown', createRefusal('NOT_FOUND')],
    ['malformed', createRefusal('VALIDATION_FAILED', { token: 'INVALID' })],
  ])(
    'says that the order of an %s token is not found',
    async (_case, refusal) => {
      renderScreen(refusal)

      const heading = await screen.findByRole('heading', { level: 1 })

      expect(heading.textContent).toBe('Order not found')
    },
  )

  test.each(['', '?token='])('asks for nothing with %j', (search) => {
    const { request } = renderScreen(ORDER_ANSWER, search)

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'Order not found',
    )
    expect(request).not.toHaveBeenCalled()
  })

  test.each([
    ['unreachable', new TypeError('Failed to fetch')],
    ['refusing for too many tries', createRefusal('TOO_MANY_REQUESTS')],
  ])('tries again when the API is %s', async (_case, failure) => {
    const { answer } = renderScreen(failure)
    const retry = await screen.findByRole('button', { name: 'Try again' })

    answer.mockReturnValueOnce(ORDER_ANSWER)

    fireEvent.click(retry)

    expect(await screen.findByRole('table')).toBeDefined()
  })
})
