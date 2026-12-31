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
import { UserRole } from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import {
  ARTICLE_ID,
  confirmDialog,
  createArticleAnswer,
  createArticlePhoto,
  createRefusal,
  findInput,
  forgetGuestView,
  getDialog,
  getInput,
  getTextField,
  installDialogStubs,
  installPopoverStubs,
  pressPageButton,
  renderPanel,
  stubArticlePageApi,
  typeInto,
} from '@/tests/utils'

const PUBLISHED_AT = '2026-12-01T09:00:00.000Z'
const CONFLICT =
  'Someone changed this article while you were editing. Nothing was saved.'
const QUESTION = 'Leave without saving?'

async function openArticle(
  changes: Parameters<typeof createArticleAnswer>[1] = {},
) {
  const api = stubArticlePageApi()

  api.article.mockReturnValue(createArticleAnswer('adminArticle', changes))

  const { router } = renderPanel(`/blog/${ARTICLE_ID}`)
  await findInput('Title')

  return { api, router }
}

function isSent(variables: unknown): variables is { input: object } {
  return typeof variables === 'object' && variables !== null
}

function getSentInput(mock: { mock: { lastCall?: unknown[] } }) {
  const [variables] = mock.mock.lastCall ?? []

  if (!isSent(variables)) throw new Error('Nothing was sent')

  return variables.input
}

describe('Saving an article', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('sends only what changed, with the version', async () => {
    const { api } = await openArticle()
    api.update.mockReturnValue(
      createArticleAnswer('updateArticle', { title: 'Care', version: 2 }),
    )
    typeInto('Title', 'Care')

    await pressPageButton('Save draft')

    expect(await screen.findAllByText('Draft saved')).not.toHaveLength(0)
    expect(getSentInput(api.update)).toEqual({ title: 'Care', version: 1 })
  })

  test('sends nothing when nothing changed', async () => {
    const { api } = await openArticle()

    await pressPageButton('Save draft')

    expect(await screen.findAllByText('No changes to save')).not.toHaveLength(0)
    expect(api.update).not.toHaveBeenCalled()
  })

  test('publishes a draft in one request', async () => {
    const { api } = await openArticle()
    api.update.mockReturnValue(
      createArticleAnswer('updateArticle', {
        publishedAt: PUBLISHED_AT,
        version: 2,
      }),
    )

    await pressPageButton('Publish')

    expect(await screen.findAllByText('Article published')).not.toHaveLength(0)
    expect(getSentInput(api.update)).toEqual({ publish: true, version: 1 })
    expect(screen.getByRole('button', { name: 'Save' })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Publish' })).toBeNull()
    expect(screen.getByRole('link', { name: 'View on the site' })).toBeDefined()
    expect(screen.getByText(/^This article is on the site/)).toBeDefined()
  })

  test('warns that the old address of a published article stops working', async () => {
    await openArticle({ publishedAt: PUBLISHED_AT })

    typeInto('Address', 'care')

    expect(
      screen.getByText('Links to the old address will stop working.'),
    ).toBeDefined()
  })

  test('sends a removed cover', async () => {
    const { api } = await openArticle({ cover: createArticlePhoto('cover') })
    api.update.mockReturnValue(createArticleAnswer('updateArticle'))

    await pressPageButton('Remove photo 1')
    await pressPageButton('Save draft')

    await waitFor(() => expect(api.update).toHaveBeenCalled())

    expect(getSentInput(api.update)).toEqual({ cover: null, version: 1 })
  })

  test('keeps what was typed and saves it over the newer version', async () => {
    const { api } = await openArticle()
    api.article.mockReturnValue(
      createArticleAnswer('adminArticle', { title: 'Theirs', version: 2 }),
    )
    api.update.mockReturnValueOnce(
      createRefusal('BAD_USER_INPUT', { version: 'CHANGED' }),
    )
    api.update.mockReturnValue(
      createArticleAnswer('updateArticle', { title: 'Mine', version: 3 }),
    )
    typeInto('Title', 'Mine')

    await pressPageButton('Save draft')

    expect(await screen.findByText(CONFLICT)).toBeDefined()
    expect(getInput('Title').value).toBe('Mine')

    await pressPageButton('Save mine anyway')

    expect(await screen.findAllByText('Draft saved')).not.toHaveLength(0)
    expect(getSentInput(api.update)).toEqual({ title: 'Mine', version: 2 })
  })

  test('shows the newer version instead of what was typed', async () => {
    const { api } = await openArticle()
    api.article.mockReturnValue(
      createArticleAnswer('adminArticle', {
        title: 'Theirs',
        text: 'Their text.',
        version: 2,
      }),
    )
    api.update.mockReturnValue(
      createRefusal('BAD_USER_INPUT', { version: 'CHANGED' }),
    )
    typeInto('Title', 'Mine')
    await pressPageButton('Save draft')
    await screen.findByText(CONFLICT)

    await pressPageButton('Show the new version')

    await waitFor(() => expect(getInput('Title').value).toBe('Theirs'))

    expect(getTextField().value).toBe('Their text.')
  })

  test('asks before unsaved text is left behind', async () => {
    const { router } = await openArticle()
    typeInto('Text', 'Mine')

    fireEvent.click(screen.getByRole('link', { name: 'Back to the blog' }))
    await screen.findByRole('dialog', { name: QUESTION })
    confirmDialog(getDialog(QUESTION), 'Go back')

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    expect(router.state.location.pathname).toBe(`/blog/${ARTICLE_ID}`)
  })

  test.each([
    ['Enter in a field', () => fireEvent.submit(getInput('Title'))],
    [
      '"Publish"',
      () => fireEvent.click(screen.getByRole('button', { name: 'Publish' })),
    ],
  ])('returns to the text from the preview on %s', async (_, send) => {
    const { api } = await openArticle()
    api.update.mockReturnValue(createArticleAnswer('updateArticle'))
    typeInto('Text', '')
    await pressPageButton('Preview')

    await act(async () => void send())

    expect(
      screen
        .getByRole('button', { name: 'Write' })
        .getAttribute('aria-pressed'),
    ).toBe('true')
    expect(await screen.findByText('Enter the text.')).toBeDefined()
    expect(document.activeElement).toBe(getTextField())
  })

  test('lets a guest read a draft and change nothing', async () => {
    enterGuestView()
    const api = stubArticlePageApi(null)

    renderPanel(`/blog/${ARTICLE_ID}`)
    await findInput('Title')

    expect(getTextField().value).toBe('Brush the pair.')
    expect(getTextField().disabled).toBe(true)
    expect(screen.getByRole('region', { name: 'Preview' }).textContent).toBe(
      'Brush the pair.',
    )
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Bold' }).disabled,
    ).toBe(true)
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Publish' })
        .disabled,
    ).toBe(true)
    expect(api.update).not.toHaveBeenCalled()
  })

  test('is for administrators only', async () => {
    const api = stubArticlePageApi(UserRole.MANAGER)

    renderPanel(`/blog/${ARTICLE_ID}`)

    expect(
      await screen.findByText('This section is for administrators only.'),
    ).toBeDefined()
    expect(api.article).not.toHaveBeenCalled()
  })

  test('says that there is no such article', async () => {
    const api = stubArticlePageApi()
    api.article.mockReturnValue(createRefusal('NOT_FOUND'))

    renderPanel(`/blog/${ARTICLE_ID}`)

    expect(
      await screen.findByRole('heading', { name: 'Article not found' }),
    ).toBeDefined()
  })
})
