import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { UserRole } from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import {
  chooseOption,
  createArticlesAnswer,
  createRefusal,
  findArticleRow,
  forgetGuestView,
  installPopoverStubs,
  renderPanel,
  stubArticlesApi,
} from '@/tests/utils'

function toInput(input: Record<string, unknown> = {}) {
  return { input: { page: 1, pageSize: 20, ...input } }
}

describe('ArticleList', () => {
  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('shows what an article holds in every state', async () => {
    const api = stubArticlesApi()

    renderPanel('/blog')

    const published = await findArticleRow('Suede care')
    const draft = await findArticleRow('Laces')
    const scheduled = await findArticleRow('Next drop')
    const link = published.getByRole('link', { name: 'Suede care' })

    expect(published.getByText('Tips')).toBeDefined()
    expect(published.getByText('Published')).toBeDefined()
    expect(published.getByText('December 1, 2026')).toBeDefined()
    expect(link.getAttribute('href')).toBe(
      'http://localhost:3100/blog/suede-care',
    )
    expect(link.getAttribute('target')).toBe('_blank')
    expect(draft.getByText('News')).toBeDefined()
    expect(draft.getByText('Draft')).toBeDefined()
    expect(draft.queryByRole('link')).toBeNull()
    expect(scheduled.getByText('Scheduled')).toBeDefined()
    expect(scheduled.getByText('January 15, 2099')).toBeDefined()
    expect(scheduled.queryByRole('link')).toBeNull()
    expect(document.querySelector('tbody img')?.getAttribute('src')).toBe(
      'http://localhost:8334/suede-care-360.webp',
    )
    expect(
      screen.getByText('The site shows a change within a few minutes.'),
    ).toBeDefined()
    expect(api.articles).toHaveBeenLastCalledWith(toInput())
  })

  test('asks for the topic and the page of the address', async () => {
    const api = stubArticlesApi()
    api.articles.mockReturnValue(createArticlesAnswer(undefined, 60))

    renderPanel('/blog?topic=tips&page=2')

    await findArticleRow('Laces')

    expect(api.articles).toHaveBeenLastCalledWith(
      toInput({ page: 2, topic: 'TIPS' }),
    )
    expect(
      screen.getByRole('combobox', { name: 'Topic' }).textContent,
    ).toContain('Tips')
  })

  test('ignores what it does not know', async () => {
    const api = stubArticlesApi()

    renderPanel('/blog?topic=sales&page=first')

    await findArticleRow('Laces')

    expect(api.articles).toHaveBeenLastCalledWith(toInput())
  })

  test('puts the chosen topic into the address', async () => {
    const api = stubArticlesApi()

    const { router } = renderPanel('/blog')
    await findArticleRow('Laces')

    chooseOption('Topic', 'Reviews')

    await waitFor(() =>
      expect(api.articles).toHaveBeenLastCalledWith(
        toInput({ topic: 'REVIEWS' }),
      ),
    )

    expect(router.state.location.search).toBe('?topic=reviews')
  })

  test('says that there are no articles yet', async () => {
    const api = stubArticlesApi()
    api.articles.mockReturnValue(createArticlesAnswer([]))

    renderPanel('/blog')

    expect(await screen.findByText('No articles yet')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Clear filter' })).toBeNull()
  })

  test('clears the filter when nothing matches', async () => {
    const api = stubArticlesApi()
    api.articles.mockReturnValue(createArticlesAnswer([]))

    const { router } = renderPanel('/blog?topic=news')

    expect(await screen.findByText('No articles match')).toBeDefined()

    api.articles.mockReturnValue(createArticlesAnswer())
    fireEvent.click(screen.getByRole('button', { name: 'Clear filter' }))

    await findArticleRow('Laces')

    expect(router.state.location.search).toBe('')
    expect(document.activeElement).toBe(
      screen.getByRole('region', { name: 'Results' }),
    )
  })

  test('offers a retry after a failure', async () => {
    const api = stubArticlesApi()
    api.articles.mockReturnValue(createRefusal('INTERNAL'))

    renderPanel('/blog')

    const retry = await screen.findByRole('button', { name: 'Try again' })

    api.articles.mockReturnValue(createArticlesAnswer())
    fireEvent.click(retry)

    expect(await findArticleRow('Laces')).toBeDefined()
  })

  test('shows the last page after a page past it', async () => {
    const api = stubArticlesApi()
    api.articles.mockReturnValue(createArticlesAnswer([], 21))

    const { router } = renderPanel('/blog?page=9')

    await waitFor(() => expect(router.state.location.search).toBe('?page=2'))
  })

  test('is closed for a manager, who asks for nothing', async () => {
    const api = stubArticlesApi(UserRole.MANAGER)

    renderPanel('/blog')

    expect(
      await screen.findByText('This section is for administrators only.'),
    ).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Blog' })).toBeNull()
    expect(api.getOperationNames()).toEqual(['CurrentUser'])
  })

  test('shows the list to a guest', async () => {
    stubArticlesApi(null)
    enterGuestView()

    renderPanel('/blog')

    expect(await findArticleRow('Laces')).toBeDefined()
    expect(screen.getAllByRole('link', { name: 'Blog' })).not.toHaveLength(0)
  })
})
