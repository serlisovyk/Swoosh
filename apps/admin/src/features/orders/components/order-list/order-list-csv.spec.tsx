import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import {
  act,
  cleanup,
  fireEvent,
  screen,
  waitFor,
} from '@testing-library/react'
import { toast } from '@swoosh/ui'
import { enterGuestView } from '@/shared/session'
import type { ApiAnswer } from '@/tests/types'
import {
  createOrdersAnswer,
  createRefusal,
  findRow,
  forgetGuestView,
  installPopoverStubs,
  renderPanel,
  stubDownloads,
  stubGuestApi,
  stubOrdersApi,
} from '@/tests/utils'

const FILE_ANSWER = {
  data: { adminOrdersCsv: '\uFEFFNumber\r\n10214\r\n' },
}

function getDownload() {
  return screen.getByRole<HTMLButtonElement>('button', {
    name: 'Download CSV',
  })
}

async function pressDownload() {
  await findRow('10214')

  fireEvent.click(getDownload())
}

function getReason() {
  const reasonId = getDownload().getAttribute('aria-describedby')

  return document.getElementById(reasonId ?? '')?.textContent
}

describe('OrderList and its file', () => {
  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.useRealTimers()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('saves every page of what the address asks for', async () => {
    jest.useFakeTimers({
      advanceTimers: true,
      now: new Date(2026, 11, 31, 23, 30),
    })
    const downloads = stubDownloads()
    const api = stubOrdersApi(createOrdersAnswer({ total: 100 }))
    api.csv.mockReturnValue(FILE_ANSWER)

    renderPanel(
      '/orders?status=completed&search=anna&payment=cash&delivery=pickup&sort=total-desc&page=2',
    )

    await pressDownload()

    await waitFor(async () => expect(await downloads.read()).toHaveLength(1))

    const [file] = await downloads.read()

    expect(file?.name).toBe('orders-2026-12-31.csv')
    expect(file?.text).toBe('Number\r\n10214\r\n')
    expect(api.csv).toHaveBeenCalledWith({
      input: {
        status: 'COMPLETED',
        search: 'anna',
        paymentMethod: 'CASH',
        deliveryMethod: 'PICKUP',
        sort: 'TOTAL_DESC',
      },
      separator: 'COMMA',
    })
  })

  test('asks for semicolons where decimals are written with a comma', async () => {
    jest.spyOn(navigator, 'language', 'get').mockReturnValue('de-DE')
    stubDownloads()
    const api = stubOrdersApi()

    renderPanel('/orders')

    await pressDownload()

    await waitFor(() =>
      expect(api.csv).toHaveBeenCalledWith(
        expect.objectContaining({ separator: 'SEMICOLON' }),
      ),
    )
  })

  test('keeps the file out of the cache and asks anew each time', async () => {
    const downloads = stubDownloads()
    const api = stubOrdersApi()
    api.csv.mockReturnValue(FILE_ANSWER)

    const { client } = renderPanel('/orders')

    await pressDownload()
    await waitFor(async () => expect(await downloads.read()).toHaveLength(1))

    fireEvent.click(getDownload())
    await waitFor(async () => expect(await downloads.read()).toHaveLength(2))

    expect(api.csv).toHaveBeenCalledTimes(2)
    expect(JSON.stringify(client.cache.extract())).not.toContain('Csv')
  })

  test('shows that a file is prepared and starts no second one', async () => {
    const downloads = stubDownloads()
    const api = stubOrdersApi()
    const answers: ((answer: ApiAnswer) => void)[] = []
    api.csv.mockReturnValue(new Promise((resolve) => answers.push(resolve)))

    renderPanel('/orders')

    await pressDownload()

    await waitFor(() => expect(getDownload().ariaBusy).toBe('true'))

    fireEvent.click(getDownload())
    await waitFor(() => expect(answers).toHaveLength(1))
    await act(async () => answers[0]?.(FILE_ANSWER))

    await waitFor(() => expect(getDownload().ariaBusy).toBeNull())

    expect(api.csv).toHaveBeenCalledTimes(1)
    expect(await downloads.read()).toHaveLength(1)
  })

  test.each<[string, ApiAnswer, string]>([
    [
      'a list that is too long',
      createRefusal('VALIDATION_FAILED', { input: 'TOO_LONG' }),
      'The list is too long for one file. Narrow it by the search or filters.',
    ],
    [
      'too many files',
      createRefusal('TOO_MANY_REQUESTS'),
      'Too many requests. Try again a little later.',
    ],
    [
      'no connection',
      new TypeError('Failed to fetch'),
      'The shop cannot be reached. Check the connection and retry.',
    ],
  ])('tells of %s and saves nothing', async (_case, answer, message) => {
    const error = jest.spyOn(toast, 'error')
    const downloads = stubDownloads()
    const api = stubOrdersApi()
    api.csv.mockReturnValue(answer)

    renderPanel('/orders')

    await pressDownload()

    await waitFor(() => expect(error).toHaveBeenCalledWith(message))
    await waitFor(() => expect(getDownload().ariaBusy).toBeNull())

    expect(await downloads.read()).toHaveLength(0)
  })

  test('opens the sign-in when the session has ended, and saves nothing', async () => {
    const error = jest.spyOn(toast, 'error')
    const downloads = stubDownloads()
    const api = stubOrdersApi()

    const { router } = renderPanel('/orders')

    await findRow('10214')

    api.answer.mockReturnValue(createRefusal('UNAUTHORIZED'))
    fireEvent.click(getDownload())

    await waitFor(() => expect(router.state.location.pathname).toBe('/sign-in'))

    expect(error.mock.calls).toEqual([
      ['Your session has ended. Sign in again.'],
    ])
    expect(await downloads.read()).toHaveLength(0)
  })

  test('is off with a reason when nothing is found', async () => {
    stubOrdersApi(createOrdersAnswer({ items: [] }))

    renderPanel('/orders?search=nobody')

    await screen.findByText('No orders match')

    expect(getDownload().disabled).toBe(true)
    expect(getReason()).toBe('There is nothing to download: the list is empty.')
  })

  test('is off for a guest, since the file holds personal data', async () => {
    const api = stubGuestApi()
    enterGuestView()

    renderPanel('/orders')

    await findRow('10214')

    expect(getDownload().disabled).toBe(true)
    expect(getReason()).toBe(
      'A guest can not download orders: the file holds personal data.',
    )
    expect(api.getOperationNames()).not.toContain('AdminOrdersCsv')
  })
})
