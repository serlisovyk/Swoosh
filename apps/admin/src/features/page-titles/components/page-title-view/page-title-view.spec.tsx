import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { SitePage, UserRole } from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import {
  confirmDialog,
  createPageTitle,
  createPageTitlesAnswer,
  createRefusal,
  findInput,
  forgetGuestView,
  getDialog,
  getInput,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubPageTitlesApi,
  typeInto,
} from '@/tests/utils'

const ABOUT_DESCRIPTION =
  'Who we are: an online shop of original sneakers, with delivery by courier and free pickup in our shops.'

function createSaved(title: string, description: string) {
  const pageTitle = createPageTitle(SitePage.ABOUT, title, description)

  return { data: { updatePageTitle: pageTitle } }
}

async function openForm(word: string, title = '', description = '') {
  const api = stubPageTitlesApi()

  api.list.mockReturnValue(
    createPageTitlesAnswer(createPageTitle(SitePage.ABOUT, title, description)),
  )

  const { router } = renderPanel(`/page-titles/${word}`)

  await findInput('Title')

  return { api, router }
}

function getPreview() {
  return screen.getByRole('region', { name: 'How it may look in Google' })
}

function getPreviewLines() {
  return [...getPreview().querySelectorAll('p')].map((line) => line.textContent)
}

function getDescribedText(label: string) {
  const ids = getInput(label).getAttribute('aria-describedby') ?? ''

  return ids
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent)
    .join(' ')
}

function getButton(name: string) {
  return screen.getByRole<HTMLButtonElement>('button', { name })
}

function save() {
  fireEvent.click(getButton('Save'))
}

describe('PageTitleView', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('shows the own texts with their lengths and the preview', async () => {
    await openForm('about', 'Who we are', 'A shop of sneakers.')

    expect(
      screen.getByRole('heading', { level: 1, name: 'About us' }),
    ).toBeDefined()
    expect(
      screen
        .getByRole('link', { name: 'Back to page titles' })
        .getAttribute('href'),
    ).toBe('/page-titles')
    expect(getInput('Title').value).toBe('Who we are')
    expect(getDescribedText('Title')).toBe(
      'Empty means: About us25 characters with the name of the shop. Google shows about 60.',
    )
    expect(getDescribedText('Description')).toBe(
      `Empty means: ${ABOUT_DESCRIPTION}19 characters. Google shows about 160.`,
    )
    expect(getPreviewLines()).toEqual([
      'localhost:3100 › about',
      'Who we are | Swoosh Store',
      'A shop of sneakers.',
    ])
  })

  test('shows the texts of the code for empty fields', async () => {
    await openForm('about')

    expect(getInput('Title').value).toBe('')
    expect(getPreviewLines()).toEqual([
      'localhost:3100 › about',
      'About us | Swoosh Store',
      ABOUT_DESCRIPTION,
    ])
    expect(getButton('Use the default').disabled).toBe(true)
  })

  test('takes the text of the code for the field that is empty', async () => {
    await openForm('about', '', 'A shop of sneakers.')

    expect(getPreviewLines().slice(1)).toEqual([
      'About us | Swoosh Store',
      'A shop of sneakers.',
    ])
    expect(getButton('Use the default').disabled).toBe(false)
  })

  test('follows what is typed and warns past the advice', async () => {
    await openForm('about')
    const long = 'word '.repeat(40).trim()

    typeInto('Title', 'a'.repeat(45))

    expect(getDescribedText('Title')).toBe(
      'Empty means: About us60 characters with the name of the shop. Google shows about 60.',
    )
    expect(getPreviewLines()[1]).toBe(`${'a'.repeat(45)} | Swoosh Store`)

    typeInto('Title', 'a'.repeat(46))
    typeInto('Description', long)

    expect(getDescribedText('Title')).toBe(
      'Empty means: About us61 characters with the name of the shop. Google shows about 60. The end may be cut.',
    )
    expect(getDescribedText('Description')).toContain(
      '199 characters. Google shows about 160. The end may be cut.',
    )
    expect(getPreviewLines().slice(1)).toEqual([
      `${'a'.repeat(46)} | Swoosh Stor…`,
      `${long.slice(0, 160).trimEnd()}…`,
    ])
    expect(getInput('Title').getAttribute('aria-invalid')).toBeNull()
    expect(getPreview().closest('[aria-live]')).toBeNull()
  })

  test('puts the name of the shop first on the home page', async () => {
    await openForm('home')

    expect(getPreviewLines().slice(0, 2)).toEqual([
      'localhost:3100',
      'Swoosh Store | Original sneakers online',
    ])
  })

  test.each([
    [
      'catalog',
      'Only for the first page of the catalog. Sections, categories and search make their titles from their names.',
    ],
    [
      'blog',
      'The topics and the next pages keep their own titles and take this description.',
    ],
    ['custom-order', ''],
  ])('says what the texts of %s are for', async (word, note) => {
    await openForm(word)

    expect(screen.queryByText(/first page|next pages/)?.textContent ?? '').toBe(
      note,
    )
  })

  test('empties both fields by "Use the default" and saves only then', async () => {
    const { api } = await openForm('about', 'Who we are', 'A shop.')
    api.change.mockReturnValue(createSaved('', ''))

    fireEvent.click(getButton('Use the default'))

    expect(getInput('Title').value).toBe('')
    expect(getInput('Description').value).toBe('')
    expect(document.activeElement).toBe(getInput('Title'))
    expect(getPreviewLines()[1]).toBe('About us | Swoosh Store')
    expect(getButton('Use the default').disabled).toBe(true)
    expect(api.change).not.toHaveBeenCalled()

    save()

    expect(await screen.findAllByText('Page saved')).not.toHaveLength(0)
    expect(api.change).toHaveBeenCalledWith('UpdatePageTitle', {
      input: { page: 'ABOUT', title: '', description: '' },
    })
  })

  test('stays with the saved values without extra spaces', async () => {
    const { api, router } = await openForm('about')
    api.change.mockReturnValue(createSaved('Our story', ''))

    typeInto('Title', '  Our story  ')
    save()

    await waitFor(() => expect(getInput('Title').value).toBe('Our story'))

    expect(screen.getAllByText('Page saved')).not.toHaveLength(0)
    expect(api.change).toHaveBeenCalledWith('UpdatePageTitle', {
      input: { page: 'ABOUT', title: 'Our story', description: '' },
    })

    fireEvent.click(screen.getByRole('link', { name: 'Back to page titles' }))

    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/page-titles'),
    )
  })

  test('sends nothing when nothing was changed', async () => {
    const { api } = await openForm('about', 'Who we are')

    typeInto('Title', ' Who we are ')
    save()

    expect(await screen.findAllByText('No changes to save')).not.toHaveLength(0)
    expect(getInput('Title').value).toBe('Who we are')
    expect(api.change).not.toHaveBeenCalled()
  })

  test.each([
    ['Title', 'a'.repeat(101), 'A title has up to 100 characters.'],
    ['Description', 'a'.repeat(301), 'A description has up to 300 characters.'],
    ['Description', 'One\nTwo', 'Write it in one line.'],
  ])('refuses a wrong %s at its field', async (label, text, message) => {
    const { api } = await openForm('about')

    typeInto(label, text)
    save()

    expect(await screen.findByText(message)).toBeDefined()
    expect(getInput(label).getAttribute('aria-invalid')).toBe('true')
    expect(api.change).not.toHaveBeenCalled()
  })

  test('takes the longest texts, spaces around them not counted', async () => {
    const { api } = await openForm('about')
    api.change.mockReturnValue(createSaved('a', 'b'))

    typeInto('Title', ` ${'a'.repeat(100)} `)
    typeInto('Description', ` ${'b'.repeat(300)} `)
    save()

    await screen.findAllByText('Page saved')

    expect(api.change).toHaveBeenCalledTimes(1)
  })

  test('puts an error of the API at its field', async () => {
    const { api } = await openForm('about')
    api.change.mockReturnValue(
      createRefusal('BAD_USER_INPUT', { title: 'TOO_LONG' }),
    )

    typeInto('Title', 'Our story')
    save()

    expect(
      await screen.findByText('A title has up to 100 characters.'),
    ).toBeDefined()
    expect(getInput('Title').getAttribute('aria-invalid')).toBe('true')
  })

  test('puts any other error above the button', async () => {
    await openForm('about')

    typeInto('Title', 'Our story')
    save()

    const failure = await screen.findByText('Something went wrong. Try again.')

    expect(failure.nextElementSibling).toBe(getButton('Save'))
    expect(getInput('Title').value).toBe('Our story')
  })

  test('asks before unsaved texts are left behind', async () => {
    const { router } = await openForm('about')

    typeInto('Title', 'Our story')
    fireEvent.click(screen.getByRole('link', { name: 'Back to page titles' }))
    await screen.findByRole('dialog', { name: 'Leave without saving?' })
    confirmDialog(getDialog('Leave without saving?'), 'Go back')

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    expect(router.state.location.pathname).toBe('/page-titles/about')
    expect(getInput('Title').value).toBe('Our story')
  })

  test('says that it failed and reads again', async () => {
    const api = stubPageTitlesApi()
    api.list.mockReturnValueOnce(createRefusal('INTERNAL'))

    renderPanel('/page-titles/about')

    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))

    expect(await findInput('Title')).toBeDefined()
  })

  test('says that it is loading', async () => {
    const api = stubPageTitlesApi()
    api.list.mockReturnValue(new Promise(() => {}))

    renderPanel('/page-titles/about')

    expect(await screen.findByRole('region', { name: 'Loading' })).toBeDefined()
  })

  test('says that an unknown page is not found', async () => {
    const api = stubPageTitlesApi()

    renderPanel('/page-titles/sale')

    expect(
      await screen.findByRole('heading', { name: 'Page not found' }),
    ).toBeDefined()
    expect(
      screen
        .getByRole('link', { name: 'Go to page titles' })
        .getAttribute('href'),
    ).toBe('/page-titles')
    expect(api.getOperationNames()).toEqual(['CurrentUser'])
  })

  test('is for administrators only, and asks nothing for a manager', async () => {
    const api = stubPageTitlesApi(UserRole.MANAGER)

    renderPanel('/page-titles/about')

    expect(
      await screen.findByText('This section is for administrators only.'),
    ).toBeDefined()
    expect(api.getOperationNames()).toEqual(['CurrentUser'])
  })

  test('shows a guest everything with the fields and buttons off', async () => {
    const api = stubPageTitlesApi(null)
    enterGuestView()
    api.list.mockReturnValue(
      createPageTitlesAnswer(createPageTitle(SitePage.ABOUT, 'Who we are')),
    )

    renderPanel('/page-titles/about')
    await findInput('Title')

    expect(screen.getByText('A guest can not change a page.')).toBeDefined()
    expect(getInput('Title').disabled).toBe(true)
    expect(getInput('Description').disabled).toBe(true)
    expect(getButton('Save').disabled).toBe(true)
    expect(getButton('Use the default').disabled).toBe(true)
    expect(getPreviewLines()[1]).toBe('Who we are | Swoosh Store')
  })
})
