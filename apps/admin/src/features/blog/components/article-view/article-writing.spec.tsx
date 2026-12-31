import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, screen, waitFor, within } from '@testing-library/react'
import { PhotoState } from '@/shared/graphql/generated'
import {
  addPhotoToText,
  ARTICLE_ID,
  createArticleAnswer,
  createArticlePhoto,
  createImageFile,
  createRefusal,
  findInput,
  getTextField,
  installDialogStubs,
  installPopoverStubs,
  pressPageButton,
  renderPanel,
  selectText,
  stubArticlePageApi,
  stubPreviews,
  stubStorage,
  typeInto,
} from '@/tests/utils'

async function openArticle(text = 'Brush the pair.') {
  const api = stubArticlePageApi()
  const put = stubStorage()

  api.article.mockReturnValue(createArticleAnswer('adminArticle', { text }))
  renderPanel(`/blog/${ARTICLE_ID}`)
  await findInput('Title')

  return { api, put }
}

function getPreview() {
  return within(screen.getByRole('region', { name: 'Preview' }))
}

describe('Writing the text of an article', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  beforeAll(() => void stubPreviews())

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test.each([
    ['Heading', 'shoe', [0, 4], '## shoe', 'shoe'],
    ['Heading', '', [0, 0], '## Heading', 'Heading'],
    ['Bold', 'shoe', [0, 4], '**shoe**', 'shoe'],
    ['Bold', '', [0, 0], '**bold text**', 'bold text'],
    [
      'Link',
      'shoe',
      [0, 4],
      '[shoe](https://example.com)',
      'https://example.com',
    ],
    ['Link', '', [0, 0], '[link text](https://example.com)', 'link text'],
    ['List', 'a\nb', [0, 3], '- a\n- b', '- a\n- b'],
    ['List', '', [0, 0], '- List item', 'List item'],
  ])(
    'puts %s around the selection %j',
    async (button, text, [start, end], written, selected) => {
      await openArticle(text || 'x')
      typeInto('Text', text)
      selectText(start ?? 0, end)

      await pressPageButton(button)

      const field = getTextField()
      const { selectionStart, selectionEnd } = field

      expect(field.value).toBe(written)
      expect(field.value.slice(selectionStart, selectionEnd)).toBe(selected)
    },
  )

  test('counts the characters and shows the text beside the field', async () => {
    await openArticle()

    typeInto('Text', `${'a'.repeat(1233)} ## end`)

    expect(screen.getByText('1,240 of 30,000')).toBeDefined()

    typeInto(
      'Text',
      '## Laces\n\n[Care](/blog/care) and [shop](https://a.test)',
    )

    await getPreview().findByRole('heading', { name: 'Laces' })

    const inner = getPreview().getByRole('link', { name: /Care/ })
    const outer = getPreview().getByRole('link', { name: 'shop' })

    expect(inner.getAttribute('href')).toBe('http://localhost:3100/blog/care')
    expect(outer.getAttribute('href')).toBe('https://a.test')
  })

  test('adds a photo at the cursor and sends it with the text', async () => {
    const { api, put } = await openArticle('Before after')
    selectText(6)

    await addPhotoToText('A [red] shoe', createImageFile('a.png'))

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    expect(getTextField().value).toBe('Before![A \\[red\\] shoe](file-1) after')
    expect(put).toHaveBeenCalledTimes(1)

    const picture = await getPreview().findByRole('img', {
      name: 'A [red] shoe',
    })

    expect(picture.getAttribute('src')).toMatch(/^blob:/)

    api.update.mockReturnValue(createArticleAnswer('updateArticle'))
    await pressPageButton('Save draft')

    await waitFor(() => expect(api.update).toHaveBeenCalled())

    expect(api.update.mock.lastCall?.[0]).toMatchObject({
      input: { photos: [{ fileId: 'file-1', alt: 'A [red] shoe' }] },
    })
  })

  test('asks for the file and the description of a photo', async () => {
    const { api } = await openArticle()

    await pressPageButton('Photo')
    await pressPageButton('Add photo')

    expect(screen.getByText('Choose a file.')).toBeDefined()
    expect(screen.getByText('Describe the photo.')).toBeDefined()
    expect(api.createUpload).not.toHaveBeenCalled()
  })

  test('keeps a failure in the dialog and leaves the text', async () => {
    const { put } = await openArticle()
    put.mockReturnValue(new Response(null, { status: 500 }))

    await addPhotoToText('A shoe', createImageFile('a.png'))

    expect(
      await screen.findByText('The file did not reach the storage. Try again.'),
    ).toBeDefined()
    expect(getTextField().value).toBe('Brush the pair.')
  })

  test.each([
    ['![](file-9)', 'Describe every photo'],
    [`![${'a'.repeat(201)}](file-9)`, 'A description is up to 200 characters'],
    ['![A shoe](file-9)', 'The text names a photo that is not here'],
    ['a'.repeat(30_001), 'A text is up to 30,000 characters.'],
  ])('refuses the text %j before sending', async (text, message) => {
    const { api } = await openArticle()
    typeInto('Text', text)

    await pressPageButton('Save draft')

    expect(await screen.findByText(message)).toBeDefined()
    expect(api.update).not.toHaveBeenCalled()
  })

  test('refuses more than 20 photos and the cover in the text', async () => {
    const api = stubArticlePageApi()
    const photos = Array.from({ length: 21 }, (_, index) =>
      createArticlePhoto(`p${index}`),
    )
    const toText = (count: number) =>
      photos
        .slice(0, count)
        .map(({ fileId }) => `![${fileId}](${fileId})`)
        .join(' ')

    api.article.mockReturnValue(
      createArticleAnswer('adminArticle', {
        photos,
        text: toText(21),
        cover: createArticlePhoto('cover'),
      }),
    )
    renderPanel(`/blog/${ARTICLE_ID}`)
    await findInput('Title')

    typeInto('Text', `${toText(21)} more`)
    await pressPageButton('Save draft')

    expect(
      await screen.findByText('Up to 20 photos in an article'),
    ).toBeDefined()

    typeInto('Text', '![A shoe](cover)')
    await pressPageButton('Save draft')

    expect(
      await screen.findByText('The cover can not be repeated in the text'),
    ).toBeDefined()
  })

  test('says that a file waited too long', async () => {
    const { api } = await openArticle()
    await addPhotoToText('A shoe', createImageFile('a.png'))
    api.update.mockReturnValue({
      errors: [
        { message: 'File not found', extensions: { code: 'NOT_FOUND' } },
      ],
    })

    await pressPageButton('Save draft')

    expect(
      await screen.findByText('This file waited too long. Add the photo again'),
    ).toBeDefined()
  })

  test('shows the errors of the API at their fields', async () => {
    const { api } = await openArticle()
    api.update.mockReturnValue(
      createRefusal('BAD_USER_INPUT', { slug: 'TAKEN' }),
    )
    typeInto('Address', 'laces')

    await pressPageButton('Save draft')

    await waitFor(() =>
      expect(
        screen.getByRole('textbox', { name: /^Address/ }).ariaInvalid,
      ).toBe('true'),
    )
  })

  test('says that a photo is still being processed', async () => {
    const api = stubArticlePageApi()
    api.article.mockReturnValue(
      createArticleAnswer('adminArticle', {
        text: '![A shoe](slow)',
        photos: [createArticlePhoto('slow', PhotoState.PENDING)],
      }),
    )

    renderPanel(`/blog/${ARTICLE_ID}`)
    await findInput('Title')

    expect(
      getPreview().getByText('This photo is being processed.'),
    ).toBeDefined()
    expect(getPreview().queryByRole('img')).toBeNull()
  })
})
