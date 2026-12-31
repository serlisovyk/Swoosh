import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { enterGuestView } from '@/shared/session'
import {
  createArticle,
  chooseOption,
  createArticlesAnswer,
  createRefusal,
  findArticleRow,
  forgetGuestView,
  getButtonByName,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubArticlesApi,
  LACES,
  SUEDE,
} from '@/tests/utils'

const PUBLISHED_LACES = createArticle('Laces', '2026-12-31T09:00:00.000Z')

function ask(button: string, question: string) {
  fireEvent.click(getButtonByName(button))

  return within(screen.getByRole('dialog', { name: question }))
}

function getRowButtons(row: Awaited<ReturnType<typeof findArticleRow>>) {
  return row.getAllByRole('button').map((button) => button.textContent)
}

describe('actions of an article', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('offers each state its buttons', async () => {
    stubArticlesApi()

    renderPanel('/blog')

    const published = await findArticleRow('Suede care')
    const draft = await findArticleRow('Laces')
    const scheduled = await findArticleRow('Next drop')

    expect(getRowButtons(published)).toEqual(['Withdraw', ''])
    expect(getRowButtons(draft)).toEqual(['Publish', ''])
    expect(getRowButtons(scheduled)).toEqual(['Publish now', 'Withdraw', ''])
    expect(getButtonByName('Delete Laces')).toBeDefined()
  })

  test('publishes a draft after a question', async () => {
    const api = stubArticlesApi()
    api.change.mockReturnValue({
      data: {
        publishArticle: { id: 'laces', publishedAt: '2026-12-31T09:00:00Z' },
      },
    })

    renderPanel('/blog')
    await findArticleRow('Laces')

    const dialog = ask('Publish Laces', 'Publish “Laces”?')

    expect(dialog.getByText('Everyone will see it on the site.')).toBeDefined()
    expect(dialog.queryByText('This can not be undone.')).toBeNull()
    expect(api.change).not.toHaveBeenCalled()

    api.articles.mockReturnValue(createArticlesAnswer([PUBLISHED_LACES]))
    fireEvent.click(dialog.getByRole('button', { name: 'Publish' }))

    expect(await screen.findAllByText('Article published')).not.toHaveLength(0)
    expect(api.change).toHaveBeenCalledWith('PublishArticle', { id: 'laces' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(getButtonByName('Withdraw Laces'))
  })

  test('takes an article off the site after a question', async () => {
    const api = stubArticlesApi()
    api.change.mockReturnValue({
      data: { withdrawArticle: { id: 'suede-care', publishedAt: null } },
    })

    renderPanel('/blog')
    await findArticleRow('Suede care')

    const dialog = ask('Withdraw Suede care', 'Take “Suede care” off the site?')

    expect(
      dialog.getByText(
        'It becomes a draft. Published again, it gets a new date.',
      ),
    ).toBeDefined()

    api.articles.mockReturnValue(
      createArticlesAnswer([createArticle('Suede care')]),
    )
    fireEvent.click(dialog.getByRole('button', { name: 'Withdraw' }))

    expect(await screen.findAllByText('Article withdrawn')).not.toHaveLength(0)
    expect(api.change).toHaveBeenCalledWith('WithdrawArticle', {
      id: 'suede-care',
    })
    expect(document.activeElement).toBe(getButtonByName('Publish Suede care'))
  })

  test('deletes an article and goes on to the next one', async () => {
    const api = stubArticlesApi()
    api.change.mockReturnValue({ data: { deleteArticle: true } })

    renderPanel('/blog')
    await findArticleRow('Laces')

    const dialog = ask(
      'Delete Suede care',
      'Delete “Suede care” with its photos?',
    )

    expect(dialog.getByText('This can not be undone.')).toBeDefined()

    api.articles.mockReturnValue(createArticlesAnswer([LACES]))
    fireEvent.click(dialog.getByRole('button', { name: 'Delete' }))

    expect(await screen.findAllByText('Article deleted')).not.toHaveLength(0)
    expect(api.change).toHaveBeenCalledWith('DeleteArticle', {
      id: 'suede-care',
    })
    expect(screen.queryByText('Suede care')).toBeNull()
    expect(document.activeElement).toBe(getButtonByName('Delete Laces'))
  })

  test('opens the page before after the last row of a page', async () => {
    const api = stubArticlesApi()
    api.articles.mockReturnValue(createArticlesAnswer([SUEDE], 21))
    api.change.mockReturnValue({ data: { deleteArticle: true } })

    const { router } = renderPanel('/blog?page=2')
    await findArticleRow('Suede care')

    const dialog = ask(
      'Delete Suede care',
      'Delete “Suede care” with its photos?',
    )

    api.articles.mockReturnValue(createArticlesAnswer([], 20))
    fireEvent.click(dialog.getByRole('button', { name: 'Delete' }))

    await waitFor(() => expect(router.state.location.search).toBe(''))
  })

  test('forgets a deleted article under every topic', async () => {
    const api = stubArticlesApi()
    api.change.mockReturnValue({ data: { deleteArticle: true } })

    renderPanel('/blog')
    await findArticleRow('Laces')

    api.articles.mockReturnValue(createArticlesAnswer([LACES]))
    chooseOption('Topic', 'News')
    await waitFor(() => expect(screen.queryByText('Suede care')).toBeNull())

    const dialog = ask('Delete Laces', 'Delete “Laces” with its photos?')

    api.articles.mockReturnValue(createArticlesAnswer([]))
    fireEvent.click(dialog.getByRole('button', { name: 'Delete' }))
    await screen.findByText('No articles match')

    api.articles.mockReturnValue(new Promise(() => undefined))
    chooseOption('Topic', 'All')

    expect(await screen.findByText('Suede care')).toBeDefined()
    expect(screen.queryByText('Laces')).toBeNull()
  })

  test('sends one request and stays open until it is answered', async () => {
    const api = stubArticlesApi()
    api.change.mockReturnValue(new Promise(() => undefined))

    renderPanel('/blog')
    await findArticleRow('Laces')

    const dialog = ask('Publish Laces', 'Publish “Laces”?')
    const confirm = dialog.getByRole('button', { name: 'Publish' })

    fireEvent.click(confirm)
    fireEvent.click(confirm)
    fireEvent.click(dialog.getByRole('button', { name: 'Go back' }))

    await waitFor(() => expect(api.change).toHaveBeenCalledTimes(1))

    expect(screen.getByRole('dialog')).toBeDefined()
  })

  test('keeps a failure in the dialog', async () => {
    const api = stubArticlesApi()
    api.change.mockReturnValue(createRefusal('INTERNAL'))

    renderPanel('/blog')
    await findArticleRow('Laces')

    const dialog = ask('Publish Laces', 'Publish “Laces”?')

    fireEvent.click(dialog.getByRole('button', { name: 'Publish' }))

    expect(
      await dialog.findByText('Something went wrong. Try again.'),
    ).toBeDefined()
    expect(screen.getByRole('dialog')).toBeDefined()

    fireEvent.click(dialog.getByRole('button', { name: 'Go back' }))
    const again = ask('Publish Laces', 'Publish “Laces”?')

    expect(again.queryByText('Something went wrong. Try again.')).toBeNull()
  })

  test('says that an article is gone and reads the list again', async () => {
    const api = stubArticlesApi()
    api.change.mockReturnValue(createRefusal('NOT_FOUND'))

    renderPanel('/blog')
    await findArticleRow('Laces')

    const dialog = ask('Publish Laces', 'Publish “Laces”?')

    api.articles.mockReturnValue(createArticlesAnswer([SUEDE]))
    fireEvent.click(dialog.getByRole('button', { name: 'Publish' }))

    expect(
      await screen.findAllByText('The article was already deleted'),
    ).not.toHaveLength(0)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.queryByText('Laces')).toBeNull()
  })

  test('shows a guest every button off', async () => {
    const api = stubArticlesApi(null)
    enterGuestView()

    renderPanel('/blog')
    await findArticleRow('Laces')

    expect(screen.getByText('A guest can not change an article.')).toBeDefined()
    expect(getButtonByName('Publish Laces').disabled).toBe(true)
    expect(getButtonByName('Withdraw Suede care').disabled).toBe(true)
    expect(getButtonByName('Delete Laces').disabled).toBe(true)
    expect(api.change).not.toHaveBeenCalled()
  })
})
