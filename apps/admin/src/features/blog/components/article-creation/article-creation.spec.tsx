import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, screen, waitFor } from '@testing-library/react'
import { enterGuestView } from '@/shared/session'
import {
  ARTICLE_ID,
  chooseFiles,
  chooseOption,
  createArticleAnswer,
  createImageFile,
  describePhoto,
  findArticleRow,
  findInput,
  forgetGuestView,
  getInput,
  installDialogStubs,
  installPopoverStubs,
  pressPageButton,
  renderPanel,
  stubArticlePageApi,
  stubArticlesApi,
  stubPreviews,
  stubStorage,
  typeInto,
} from '@/tests/utils'

async function writeArticle() {
  const api = stubArticlePageApi()

  api.create.mockReturnValue(createArticleAnswer('createArticle'))

  const { router } = renderPanel('/blog/new')
  await findInput('Title')

  typeInto('Title', 'Suede care')
  chooseOption('Topic', 'Tips')
  typeInto('Summary', 'How to keep suede clean.')
  typeInto('Text', 'Brush the pair.')

  return { api, router }
}

describe('A new article', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  beforeAll(() => void stubPreviews())

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('takes its address from the title and opens after the first save', async () => {
    const { api, router } = await writeArticle()

    expect(getInput('Address').value).toBe('suede-care')

    await pressPageButton('Save draft')

    await waitFor(() =>
      expect(router.state.location.pathname).toBe(`/blog/${ARTICLE_ID}`),
    )

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.create.mock.lastCall?.[0]).toEqual({
      input: {
        title: 'Suede care',
        slug: 'suede-care',
        topic: 'TIPS',
        summary: 'How to keep suede clean.',
        text: 'Brush the pair.',
        photos: [],
        publish: false,
      },
    })
  })

  test('takes one cover with a description', async () => {
    const { api } = await writeArticle()
    stubStorage()

    await chooseFiles(createImageFile('a.png'))
    describePhoto(1, 'A suede shoe')

    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Add cover' })
        .disabled,
    ).toBe(true)
    expect(screen.queryByText('Main')).toBeNull()
    expect(
      screen.queryByRole('button', { name: /^(Make main|Move photo)/ }),
    ).toBeNull()

    await pressPageButton('Save draft')

    await waitFor(() => expect(api.create).toHaveBeenCalled())

    expect(api.create.mock.lastCall?.[0]).toMatchObject({
      input: { cover: { fileId: 'file-1', alt: 'A suede shoe' } },
    })
  })

  test('is published in one request', async () => {
    const { api } = await writeArticle()

    await pressPageButton('Publish')

    expect(await screen.findAllByText('Article published')).not.toHaveLength(0)
    expect(api.create.mock.lastCall?.[0]).toMatchObject({
      input: { publish: true },
    })
  })

  test('is offered in the list', async () => {
    stubArticlesApi()

    renderPanel('/blog')
    await findArticleRow('Laces')

    expect(
      screen.getByRole('link', { name: 'New article' }).getAttribute('href'),
    ).toBe('/blog/new')
  })

  test('is not offered to a guest', async () => {
    enterGuestView()
    stubArticlesApi(null)

    renderPanel('/blog')
    await findArticleRow('Laces')

    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'New article' })
        .disabled,
    ).toBe(true)
  })
})
