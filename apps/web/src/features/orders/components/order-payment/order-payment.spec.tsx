import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import {
  PAYMENT_LINK_ANSWER,
  PAYMENT_URL,
  UNPAID_ORDER,
} from '@/tests/constants'
import type { ApiAnswer } from '@/tests/types'
import {
  createApiClient,
  createRefusal,
  createSessionWrapper,
  mockLeaveShop,
  mockRouterReplace,
} from '@/tests/utils'

mockRouterReplace()
const leaveShop = mockLeaveShop()

const { EmailedOrderScreen } = await import('../emailed-order-screen')

const ANSWER_MS = 10

const UNPAID_TEXT = /is not paid yet/
const WAITING_TEXT = /Waiting for the answer/
const PAID_TEXT = /Your order is paid/
const LATE_TEXT = /has not answered yet/

function answerOrder(changes: object = {}) {
  return { data: { orderByToken: { ...UNPAID_ORDER, ...changes } } }
}

function pass(milliseconds = 0) {
  return act(() => jest.advanceTimersByTimeAsync(milliseconds + ANSWER_MS))
}

async function renderOrder(answer: ApiAnswer = answerOrder(), from = '') {
  window.history.replaceState(null, '', `/order?token=secret${from}`)

  const api = createApiClient()
  api.answer.mockReturnValueOnce(answer)

  const view = render(<EmailedOrderScreen />, {
    wrapper: createSessionWrapper(undefined, api),
  })

  await pass()

  return { ...api, ...view }
}

function renderReturned(answer?: ApiAnswer) {
  return renderOrder(answer, '&from=payment')
}

function press(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}

function getNotice() {
  return screen.getByRole('status').textContent
}

function getPayments({ answer }: Awaited<ReturnType<typeof renderOrder>>) {
  return answer.mock.calls.filter(([name]) => name === 'PayOrder')
}

describe('OrderPayment', () => {
  beforeEach(() => void jest.useFakeTimers())

  afterEach(() => {
    cleanup()
    sessionStorage.clear()
    leaveShop.mockClear()
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  test('leaves for the payment with the address of the page kept', async () => {
    const page = await renderOrder()
    page.answer.mockReturnValueOnce(PAYMENT_LINK_ANSWER)

    expect(getNotice()).toMatch(UNPAID_TEXT)

    press('Pay now')

    const button = screen.getByRole('button', { name: 'Pay now' })

    expect(button.getAttribute('aria-busy')).toBe('true')

    await pass()

    expect(leaveShop.mock.calls).toEqual([[PAYMENT_URL]])
    expect(page.request.mock.calls[1]).toEqual([
      { input: { token: 'secret' } },
      undefined,
    ])
    expect(Object.values(sessionStorage)).toEqual(['/order?token=secret'])
    expect(button.getAttribute('aria-busy')).toBe('true')
  })

  test('asks for one payment when pressed twice', async () => {
    const page = await renderOrder()
    page.answer.mockReturnValue(PAYMENT_LINK_ANSWER)

    press('Pay now')
    press('Pay now')
    await pass()

    expect(getPayments(page)).toHaveLength(1)
  })

  test('is ready again when the browser brings the page back', async () => {
    const page = await renderOrder()
    page.answer.mockReturnValue(PAYMENT_LINK_ANSWER)

    press('Pay now')
    await pass()

    act(() => {
      window.dispatchEvent(
        new PageTransitionEvent('pageshow', { persisted: true }),
      )
    })

    const button = screen.getByRole('button', { name: 'Pay now' })

    expect(button.getAttribute('aria-busy')).toBeNull()
  })

  test('shows a failure and lets the person try again', async () => {
    const page = await renderOrder()
    page.answer.mockReturnValueOnce(createRefusal('INTERNAL'))

    press('Pay now')
    await pass()

    const button = screen.getByRole('button', { name: 'Pay now' })

    expect(screen.getByRole('alert').textContent).toBe(
      'Something went wrong. Try again.',
    )
    expect(button.getAttribute('aria-busy')).toBeNull()
    expect(leaveShop).not.toHaveBeenCalled()
  })

  test('reads the order again when its state has changed', async () => {
    const page = await renderOrder()

    page.answer
      .mockReturnValueOnce(createRefusal('CONFLICT'))
      .mockReturnValueOnce(answerOrder({ paymentStatus: 'PAID' }))

    press('Pay now')
    await pass()

    expect(getNotice()).toMatch(PAID_TEXT)
    expect(screen.queryByRole('button', { name: 'Pay now' })).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  test('says so when an order that looks unpaid can not be paid', async () => {
    const page = await renderOrder()

    page.answer
      .mockReturnValueOnce(createRefusal('CONFLICT'))
      .mockReturnValueOnce(answerOrder())

    press('Pay now')
    await pass()

    expect(screen.getByRole('alert').textContent).toBe(
      'This order can no longer be paid.',
    )
  })

  test('says that a paid order is paid', async () => {
    await renderOrder(answerOrder({ paymentStatus: 'PAID' }))

    expect(getNotice()).toMatch(PAID_TEXT)
    expect(screen.queryByRole('button', { name: 'Pay now' })).toBeNull()
  })

  test.each([
    { paymentStatus: null },
    { paymentStatus: 'REFUNDING' },
    { paymentStatus: 'REFUNDED' },
    { status: 'SENT' },
    { status: 'CANCELLED' },
  ])('adds nothing to an order with %j', async (changes) => {
    await renderReturned(answerOrder(changes))

    expect(screen.getByRole('table')).toBeDefined()
    expect(screen.queryByRole('status')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Pay now' })).toBeNull()
  })

  test('waits after the payment until the answer comes', async () => {
    const page = await renderReturned()

    expect(getNotice()).toMatch(WAITING_TEXT)
    expect(screen.queryByRole('button', { name: 'Pay now' })).toBeNull()

    page.answer.mockReturnValueOnce(answerOrder({ paymentStatus: 'PAID' }))

    await pass(5000)

    expect(getNotice()).toMatch(PAID_TEXT)

    await pass(60_000)

    expect(page.request).toHaveBeenCalledTimes(2)
  })

  test('stops asking when the time is over, until asked again', async () => {
    const page = await renderReturned()
    page.answer.mockReturnValue(answerOrder())

    await pass(120_000)

    expect(getNotice()).toMatch(LATE_TEXT)
    expect(screen.queryByText(PAID_TEXT)).toBeNull()
    expect(page.request).toHaveBeenCalledTimes(7)

    page.answer.mockReturnValue(answerOrder({ paymentStatus: 'PAID' }))

    press('Check again')
    await pass()

    expect(getNotice()).toMatch(PAID_TEXT)
    expect(page.request).toHaveBeenCalledTimes(8)
  })

  test('goes on waiting after a failed read', async () => {
    const page = await renderReturned()
    page.answer.mockReturnValueOnce(new TypeError('Failed to fetch'))

    await pass(5000)

    expect(getNotice()).toMatch(WAITING_TEXT)

    page.answer.mockReturnValueOnce(answerOrder({ paymentStatus: 'PAID' }))

    await pass(5000)

    expect(getNotice()).toMatch(PAID_TEXT)
  })

  test('asks nothing while the page is hidden', async () => {
    const page = await renderReturned()

    jest.spyOn(document, 'hidden', 'get').mockReturnValue(true)

    await pass(120_000)

    expect(page.request).toHaveBeenCalledTimes(1)
    expect(getNotice()).toMatch(WAITING_TEXT)
  })

  test('asks nothing once the page is left', async () => {
    const page = await renderReturned()

    page.unmount()
    await pass(120_000)

    expect(page.request).toHaveBeenCalledTimes(1)
  })
})
