import { beforeAll, describe, expect, jest, test } from '@jest/globals'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { JANE_REVIEW } from '@/tests/constants'
import {
  createApiClient,
  createApiWrapper,
  installPopoverStubs,
} from '@/tests/utils'

type ApiClient = ReturnType<typeof createApiClient>

const { ReviewList } = await import('./review-list')

function makePage(text: string, total = 12) {
  return {
    __typename: 'ReviewsPage' as const,
    total,
    items: [{ ...JANE_REVIEW, id: text, text }],
  }
}

const FIRST_PAGE = makePage('First page')

function answerPage(text: string) {
  return { data: { reviews: makePage(text) } }
}

function expectLastAsked(page: number, sort: string, api: ApiClient) {
  const input = { productId: '1', page, pageSize: 5, sort }

  expect(api.request).toHaveBeenLastCalledWith({ input }, undefined)
}

function renderList() {
  const api = createApiClient()
  api.answer.mockReturnValue(answerPage('Second page'))

  render(<ReviewList productId="1" firstPage={FIRST_PAGE} />, {
    wrapper: createApiWrapper(api.client),
  })

  return api
}

function openPage(page: number) {
  fireEvent.click(screen.getByRole('button', { name: `Page ${page}` }))
}

function chooseSort(label: string) {
  fireEvent.click(screen.getByRole('combobox', { name: 'Sort:' }))
  fireEvent.click(screen.getByRole('option', { name: label, hidden: true }))
}

function getList() {
  return screen.getByRole('list', { name: 'Reviews' })
}

beforeAll(installPopoverStubs)

describe('ReviewList', () => {
  test('shows the page read on the server without asking the API', () => {
    const api = renderList()

    const current = screen.getByRole('button', { name: 'Page 1' })

    expect(screen.getByText('First page')).toBeTruthy()
    expect(current.getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('button', { name: 'Page 3' })).toBeTruthy()
    expect(api.request).not.toHaveBeenCalled()
  })

  test('has no pages for a few reviews', () => {
    const api = createApiClient()

    render(<ReviewList productId="1" firstPage={makePage('Only', 1)} />, {
      wrapper: createApiWrapper(api.client),
    })

    expect(screen.queryByRole('navigation')).toBeNull()
  })

  test('keeps the old page, marked as busy, while the next one loads', async () => {
    const api = renderList()

    openPage(2)

    expect(getList().getAttribute('aria-busy')).toBe('true')
    expect(screen.getByText('First page')).toBeTruthy()

    expect(await screen.findByText('Second page')).toBeTruthy()
    expect(getList().getAttribute('aria-busy')).toBe('false')

    expectLastAsked(2, 'NEWEST', api)
  })

  test('brings the start of the list into view and focus on another page', async () => {
    const scrollIntoView = jest.fn()

    HTMLElement.prototype.scrollIntoView = scrollIntoView

    renderList()

    openPage(2)

    expect(await screen.findByText('Second page')).toBeTruthy()
    expect(scrollIntoView).toHaveBeenCalled()
    expect(document.activeElement?.contains(getList())).toBe(true)
  })

  test('reads the first page again when the person comes back to it', async () => {
    const api = renderList()

    openPage(2)
    await screen.findByText('Second page')

    api.answer.mockReturnValue(answerPage('First page anew'))

    openPage(1)

    expect(await screen.findByText('First page anew')).toBeTruthy()
  })

  test('goes to page 1 in another order', async () => {
    const api = renderList()

    openPage(2)
    await screen.findByText('Second page')

    api.answer.mockReturnValue(answerPage('Best first'))

    chooseSort('Highest rating')

    expect(await screen.findByText('Best first')).toBeTruthy()

    expectLastAsked(1, 'HIGHEST_RATING', api)
  })

  test('is not overtaken by an answer that comes late', async () => {
    jest.useFakeTimers()
    const api = renderList()
    api.delay.mockReturnValueOnce(1000).mockReturnValueOnce(10)

    api.answer
      .mockReturnValueOnce(answerPage('Late page'))
      .mockReturnValueOnce(answerPage('Third page'))

    openPage(2)
    openPage(3)
    await act(() => jest.advanceTimersByTimeAsync(2000))

    expect(screen.getByText('Third page')).toBeTruthy()
    expect(screen.queryByText('Late page')).toBeNull()

    jest.useRealTimers()
  })

  test('says that a page failed and reads it again', async () => {
    const api = renderList()
    api.answer.mockReturnValueOnce(new TypeError('fetch failed'))

    openPage(2)
    await screen.findByRole('alert')

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('Second page')).toBeTruthy()

    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
  })
})
