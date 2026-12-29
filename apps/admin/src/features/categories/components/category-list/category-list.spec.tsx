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
import type { SHOP_CATEGORIES } from '@/tests/utils'
import {
  createCategoriesAnswer,
  createRefusal,
  findCategoryRow,
  forgetGuestView,
  getButtonByName,
  getCategoryNames,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubCategoriesApi,
  BOOTS,
  COURT,
  RUNNING,
} from '@/tests/utils'

function moveAnswer(...categories: typeof SHOP_CATEGORIES) {
  return { data: { moveCategory: categories } }
}

describe('CategoryList', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('lists the categories in the order of the site', async () => {
    stubCategoriesApi()

    renderPanel('/categories')

    const row = await findCategoryRow('Running')
    const link = row.getByRole('link', { name: 'Running' })

    expect(getCategoryNames()).toEqual(['Running', 'Boots', 'Court'])
    expect(link.getAttribute('href')).toBe(
      'http://localhost:3100/catalog?category=running',
    )
    expect(link.getAttribute('target')).toBe('_blank')
    expect(row.getByText('running')).toBeDefined()
    expect(
      screen.getByText('The site shows a change within a few minutes.'),
    ).toBeDefined()
  })

  test('does not move the first up or the last down', async () => {
    stubCategoriesApi()

    renderPanel('/categories')
    await findCategoryRow('Running')

    expect(getButtonByName('Move Running up').disabled).toBe(true)
    expect(getButtonByName('Move Running down').disabled).toBe(false)
    expect(getButtonByName('Move Court up').disabled).toBe(false)
    expect(getButtonByName('Move Court down').disabled).toBe(true)
  })

  test('saves a move at once and says where the category is', async () => {
    const api = stubCategoriesApi()
    api.change.mockReturnValue(moveAnswer(BOOTS, RUNNING, COURT))

    renderPanel('/categories')
    await findCategoryRow('Court')
    const button = getButtonByName('Move Running down')
    button.focus()

    fireEvent.click(button)

    expect(await screen.findByText('Running, 2 of 3')).toBeDefined()
    expect(api.change).toHaveBeenCalledWith('MoveCategory', {
      id: 'running',
      place: 2,
    })
    expect(getCategoryNames()).toEqual(['Boots', 'Running', 'Court'])
    expect(document.activeElement).toBe(getButtonByName('Move Running down'))
  })

  test('leaves the focus where the person took it', async () => {
    const api = stubCategoriesApi()
    const answer = Promise.withResolvers<ReturnType<typeof moveAnswer>>()
    api.change.mockReturnValue(answer.promise)

    renderPanel('/categories')
    await findCategoryRow('Court')
    fireEvent.click(getButtonByName('Move Running down'))
    getButtonByName('New category').focus()

    answer.resolve(moveAnswer(BOOTS, RUNNING, COURT))

    await screen.findByText('Running, 2 of 3')

    expect(document.activeElement).toBe(getButtonByName('New category'))
  })

  test('gives the focus to the other button at an edge', async () => {
    const api = stubCategoriesApi()
    api.change.mockReturnValue(moveAnswer(BOOTS, RUNNING, COURT))

    renderPanel('/categories')
    await findCategoryRow('Boots')
    const button = getButtonByName('Move Boots up')
    button.focus()

    fireEvent.click(button)

    await screen.findByText('Boots, 1 of 3')

    expect(document.activeElement).toBe(getButtonByName('Move Boots down'))
  })

  test('makes the buttons wait while a move is saved', async () => {
    const api = stubCategoriesApi()
    api.change.mockReturnValue(new Promise(() => {}))

    renderPanel('/categories')
    await findCategoryRow('Court')

    fireEvent.click(getButtonByName('Move Court up'))

    await waitFor(() => {
      expect(
        getButtonByName('Move Boots up').getAttribute('aria-disabled'),
      ).toBe('true')
    })
    fireEvent.click(getButtonByName('Move Boots up'))

    expect(api.change).toHaveBeenCalledTimes(1)
  })

  test('says why a move failed and reads the list again', async () => {
    const api = stubCategoriesApi()
    api.change.mockReturnValue(createRefusal('NOT_FOUND'))

    renderPanel('/categories')
    await findCategoryRow('Court')
    api.categories.mockReturnValue(createCategoriesAnswer([RUNNING, BOOTS]))

    fireEvent.click(getButtonByName('Move Court up'))

    expect(
      await screen.findAllByText('We could not find this.'),
    ).not.toHaveLength(0)

    await waitFor(() =>
      expect(getCategoryNames()).toEqual(['Running', 'Boots']),
    )

    expect(api.categories).toHaveBeenCalledTimes(2)
  })

  test('says that there are no categories yet', async () => {
    const api = stubCategoriesApi()
    api.categories.mockReturnValue(createCategoriesAnswer([]))

    renderPanel('/categories')

    expect(await screen.findByText('No categories yet')).toBeDefined()
  })

  test('reads a list that failed once more', async () => {
    const api = stubCategoriesApi()
    api.categories.mockReturnValueOnce(createRefusal('INTERNAL'))

    renderPanel('/categories')

    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))

    expect(await findCategoryRow('Running')).toBeDefined()
  })

  test('shows a guest the list with every button off', async () => {
    const api = stubCategoriesApi(null)
    enterGuestView()

    renderPanel('/categories')
    await findCategoryRow('Boots')

    expect(screen.getByText('A guest can not change a category.')).toBeDefined()
    expect(getButtonByName('Move Boots up').disabled).toBe(true)
    expect(getButtonByName('Move Boots down').disabled).toBe(true)
    expect(api.change).not.toHaveBeenCalled()
    expect(
      screen.getAllByRole('link', { name: 'Categories' }).length,
    ).toBeGreaterThan(0)
  })

  test('tells a manager that the section is closed, and asks nothing', async () => {
    const api = stubCategoriesApi(UserRole.MANAGER)

    renderPanel('/categories')

    expect(
      await screen.findByText('This section is for administrators only.'),
    ).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Categories' })).toBeNull()
    expect(api.getOperationNames()).toEqual(['CurrentUser'])
  })
})
