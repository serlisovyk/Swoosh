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
  BOOTS,
  COURT,
  createCategoriesAnswer,
  createRefusal,
  findCategoryRow,
  forgetGuestView,
  getButtonByName,
  getCategoryNames,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  RUNNING,
  stubCategoriesApi,
} from '@/tests/utils'

async function askToDelete(name: string) {
  await findCategoryRow(name)

  fireEvent.click(getButtonByName(`Delete ${name}`))

  return within(screen.getByRole('dialog'))
}

function confirm() {
  const dialog = within(screen.getByRole('dialog'))

  fireEvent.click(dialog.getByRole('button', { name: 'Delete' }))
}

const DELETED = { data: { deleteCategory: true } }

describe('CategoryRemoval', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('asks with the name before it deletes', async () => {
    const api = stubCategoriesApi()

    renderPanel('/categories')
    const dialog = await askToDelete('Boots')

    expect(dialog.getByRole('heading', { name: 'Delete Boots?' })).toBeDefined()
    expect(dialog.getByText('It leaves the menu of the site.')).toBeDefined()

    fireEvent.click(dialog.getByRole('button', { name: 'Go back' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.change).not.toHaveBeenCalled()
  })

  test.each([
    ['Boots', [RUNNING, COURT], 'Delete Court'],
    ['Court', [RUNNING, BOOTS], 'Delete Boots'],
  ])('deletes %s and goes to a neighbour', async (name, rest, neighbour) => {
    const api = stubCategoriesApi()
    api.change.mockReturnValue(DELETED)

    renderPanel('/categories')
    await askToDelete(name)

    confirm()

    await waitFor(() =>
      expect(getCategoryNames()).toEqual(rest.map((row) => row.name)),
    )

    expect(screen.getAllByText('Category deleted')).not.toHaveLength(0)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(getButtonByName(neighbour))
    expect(api.change).toHaveBeenCalledWith('DeleteCategory', {
      id: name.toLowerCase(),
    })
  })

  test('goes to the button of a new one after the last category', async () => {
    const api = stubCategoriesApi()
    api.categories.mockReturnValue(createCategoriesAnswer([RUNNING]))
    api.change.mockReturnValue(DELETED)

    renderPanel('/categories')
    await askToDelete('Running')

    confirm()

    expect(await screen.findByText('No categories yet')).toBeDefined()
    expect(document.activeElement).toBe(getButtonByName('New category'))
  })

  test('says why a category with products stays', async () => {
    const api = stubCategoriesApi()
    api.change.mockReturnValue(createRefusal('CONFLICT'))

    renderPanel('/categories')
    const dialog = await askToDelete('Boots')

    confirm()

    expect(
      await dialog.findByText(
        'This category still has products, maybe drafts or ones taken off sale. Move them to another category first.',
      ),
    ).toBeDefined()
    expect(getCategoryNames()).toEqual(['Running', 'Boots', 'Court'])

    fireEvent.click(dialog.getByRole('button', { name: 'Go back' }))
    const next = await askToDelete('Court')

    expect(next.queryByText(/still has products/)).toBeNull()
  })

  test('drops a category that is already gone', async () => {
    const api = stubCategoriesApi()
    api.change.mockReturnValue(createRefusal('NOT_FOUND'))

    renderPanel('/categories')
    await askToDelete('Boots')
    api.categories.mockReturnValue(createCategoriesAnswer([RUNNING, COURT]))

    confirm()

    await waitFor(() =>
      expect(getCategoryNames()).toEqual(['Running', 'Court']),
    )

    expect(
      screen.getAllByText('The category was already deleted'),
    ).not.toHaveLength(0)
    expect(api.categories).toHaveBeenCalledTimes(2)
  })

  test('keeps the question open after any other failure', async () => {
    const api = stubCategoriesApi()
    api.change.mockReturnValue(createRefusal('INTERNAL'))

    renderPanel('/categories')
    await askToDelete('Boots')

    confirm()

    await screen.findAllByText('Something went wrong. Try again.')

    expect(screen.getByRole('dialog')).toBeDefined()
    expect(getCategoryNames()).toEqual(['Running', 'Boots', 'Court'])
  })

  test('sends once, and stays open while it sends', async () => {
    const api = stubCategoriesApi()
    api.change.mockReturnValue(new Promise(() => {}))

    renderPanel('/categories')
    const dialog = await askToDelete('Boots')

    confirm()
    await dialog.findByRole('button', { busy: true })
    fireEvent.click(dialog.getByRole('button', { busy: true }))
    fireEvent.click(dialog.getByRole('button', { name: 'Go back' }))

    expect(screen.getByRole('dialog')).toBeDefined()
    expect(api.change).toHaveBeenCalledTimes(1)
  })

  test('lets a guest delete nothing', async () => {
    stubCategoriesApi(null)
    enterGuestView()

    renderPanel('/categories')
    await findCategoryRow('Running')

    expect(getButtonByName('Delete Running').disabled).toBe(true)
  })
})
