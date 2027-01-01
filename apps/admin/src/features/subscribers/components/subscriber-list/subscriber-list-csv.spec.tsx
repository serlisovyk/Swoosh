import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import {
  createSubscriber,
  createSubscribersAnswer,
  findSubscriberRow,
  installPopoverStubs,
  renderPanel,
  stubDownloads,
  stubSubscribersApi,
} from '@/tests/utils'

const FILE_ANSWER = {
  data: {
    newsletterSubscriptionsCsv: '\uFEFFEmail\r\nnina@example.com\r\n',
  },
}

const SEARCH_LINE = 'The file has all subscribers, not only the found ones.'

const EMPTY_REASON = 'There is nothing to download: the list is empty.'

function getDownload() {
  return screen.getByRole<HTMLButtonElement>('button', {
    name: 'Download CSV',
  })
}

describe('SubscriberList and its file', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  test('saves every subscriber, whatever is searched', async () => {
    jest.useFakeTimers({
      advanceTimers: true,
      now: new Date(2027, 0, 1, 23, 30),
    })
    const downloads = stubDownloads()
    const api = stubSubscribersApi()
    api.csv.mockReturnValue(FILE_ANSWER)

    renderPanel('/subscribers?search=nina&page=2')

    await findSubscriberRow('nina@')

    fireEvent.click(getDownload())

    await waitFor(async () => expect(await downloads.read()).toHaveLength(1))

    const [file] = await downloads.read()

    expect(file?.name).toBe('subscribers-2027-01-01.csv')
    expect(file?.text).toBe('Email\r\nnina@example.com\r\n')
    expect(api.csv).toHaveBeenCalledWith({ separator: 'COMMA' })
  })

  test('says during a search that the file has everyone', async () => {
    const api = stubSubscribersApi()

    const { router } = renderPanel('/subscribers')

    await findSubscriberRow('nina@')

    expect(screen.queryByText(SEARCH_LINE)).toBeNull()

    api.list.mockReturnValue(
      createSubscribersAnswer([createSubscriber('nina')], 1, 2),
    )
    await router.navigate('/subscribers?search=nina')

    expect(await screen.findByText(SEARCH_LINE)).toBeDefined()
  })

  test('stays on when a search finds nothing', async () => {
    const api = stubSubscribersApi()
    api.list.mockReturnValue(createSubscribersAnswer([], 0, 2))

    renderPanel('/subscribers?search=nobody')

    await screen.findByText('Nothing found')

    expect(getDownload().disabled).toBe(false)
    expect(screen.getByText(SEARCH_LINE)).toBeDefined()
    expect(screen.queryByText(EMPTY_REASON)).toBeNull()
  })

  test.each(['/subscribers', '/subscribers?search=nobody'])(
    'is off with its reason at %s with no subscribers at all',
    async (address) => {
      const api = stubSubscribersApi()
      api.list.mockReturnValue(createSubscribersAnswer([]))

      renderPanel(address)

      expect(await screen.findByText(EMPTY_REASON)).toBeDefined()
      expect(getDownload().disabled).toBe(true)
      expect(screen.queryByText(SEARCH_LINE)).toBeNull()
    },
  )
})
