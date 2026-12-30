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
import { UserRole } from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import {
  BOOTS_ID,
  createProduct,
  createProductPhoto,
  createProductsAnswer,
  createRefusal,
  findProductRow,
  forgetGuestView,
  installPopoverStubs,
  renderPanel,
  stubProductsApi,
} from '@/tests/utils'

const CLOSED_TEXT = 'This section is for administrators only.'

function toInput(input: Record<string, unknown> = {}) {
  return { input: { page: 1, pageSize: 20, ...input } }
}

function choose(select: string, option: string) {
  fireEvent.click(screen.getByRole('combobox', { name: select }))
  const list = within(screen.getByRole('listbox', { name: select }))

  fireEvent.click(list.getByRole('option', { name: option }))
}

function findChosen(select: string, option: string) {
  return waitFor(() =>
    expect(
      screen.getByRole('combobox', { name: select }).textContent,
    ).toContain(option),
  )
}

function getSearch() {
  return screen.getByRole<HTMLInputElement>('searchbox', { name: 'Search' })
}

function getStateTabs() {
  const tabs = within(screen.getByRole('navigation', { name: 'State' }))

  return tabs.getAllByRole('link')
}

describe('ProductList', () => {
  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('shows what a product holds', async () => {
    const api = stubProductsApi()
    api.products.mockReturnValue(
      createProductsAnswer([createProduct({ price: 9000, oldPrice: 12_000 })]),
    )

    renderPanel('/products')

    const row = await findProductRow('Meadow Runner')

    for (const text of ['Running', 'Unisex', '$90', '$120', '5', 'On sale']) {
      expect(row.getByText(text)).toBeDefined()
    }

    expect(
      screen.getByRole('link', { name: 'Products' }).getAttribute('href'),
    ).toBe('/products')
    expect(document.querySelector('tbody img')?.getAttribute('src')).toBe(
      'http://localhost:8334/meadow-360.webp',
    )
    expect(api.products).toHaveBeenLastCalledWith(toInput())
  })

  test('marks a sold out, withdrawn product without a ready photo', async () => {
    const api = stubProductsApi()
    const product = createProduct({
      isWithdrawn: true,
      photos: [createProductPhoto('raw', false)],
      colors: [],
    })
    api.products.mockReturnValue(createProductsAnswer([product]))

    renderPanel('/products')

    const row = await findProductRow('Meadow Runner')

    expect(row.getByText('Sold out')).toBeDefined()
    expect(row.getByText('Withdrawn')).toBeDefined()
    expect(document.querySelector('tbody img')).toBeNull()
  })

  test('asks for what the address says and shows it in the controls', async () => {
    const api = stubProductsApi()
    api.products.mockReturnValue(createProductsAnswer([createProduct()], 100))

    renderPanel(
      `/products?state=withdrawn&search=mea&category=${BOOTS_ID}&gender=men&stock=low&sort=price-desc&page=2`,
    )

    await findProductRow('Meadow Runner')

    expect(api.products).toHaveBeenLastCalledWith(
      toInput({
        isWithdrawn: true,
        isDraft: false,
        search: 'mea',
        categoryId: BOOTS_ID,
        gender: 'MEN',
        stock: 'LOW',
        sort: 'PRICE_DESC',
        page: 2,
      }),
    )
    expect(getSearch().value).toBe('mea')
    expect(getSearch().maxLength).toBe(100)
    expect(screen.getByRole('columnheader', { name: 'Price' }).ariaSort).toBe(
      'descending',
    )
    expect(
      getStateTabs().map((tab) => [
        tab.textContent,
        tab.getAttribute('aria-current'),
      ]),
    ).toEqual([
      ['All', null],
      ['On sale', null],
      ['Drafts', null],
      ['Withdrawn', 'page'],
    ])
  })

  test('ignores what it does not know', async () => {
    const api = stubProductsApi()

    renderPanel(
      '/products?state=hidden&category=shoes&gender=cats&stock=none&sort=random&page=first',
    )

    await findProductRow('Meadow Runner')

    expect(api.products).toHaveBeenLastCalledWith(toInput())
  })

  test('puts the filters and the sorting into the address', async () => {
    const api = stubProductsApi()

    const { router } = renderPanel('/products')

    await findProductRow('Meadow Runner')

    choose('Category', 'Boots')
    await findChosen('Category', 'Boots')
    choose('Gender', 'Kids')
    await findChosen('Gender', 'Kids')
    choose('Stock', 'Sold out')

    await waitFor(() =>
      expect(api.products).toHaveBeenLastCalledWith(
        toInput({ categoryId: BOOTS_ID, gender: 'KIDS', stock: 'SOLD_OUT' }),
      ),
    )

    fireEvent.click(screen.getByRole('button', { name: 'Stock' }))

    await waitFor(() =>
      expect(router.state.location.search).toContain('sort=stock-desc'),
    )
  })

  test('calls the first sorting of a search the best match', async () => {
    stubProductsApi()

    renderPanel('/products?search=mea')

    await findProductRow('Meadow Runner')

    expect(
      screen.getByRole('combobox', { name: 'Sort' }).textContent,
    ).toContain('Best match')
  })

  test('says that there are no products yet', async () => {
    const api = stubProductsApi()
    api.products.mockReturnValue(createProductsAnswer([]))

    renderPanel('/products')

    expect(await screen.findByText('No products yet')).toBeDefined()
  })

  test('clears everything when nothing is found', async () => {
    const api = stubProductsApi()
    api.products.mockReturnValue(createProductsAnswer([]))

    const { router } = renderPanel(
      '/products?state=withdrawn&search=zz&gender=men&stock=low&sort=name-asc',
    )

    expect(await screen.findByText('No products match')).toBeDefined()

    api.products.mockReturnValue(createProductsAnswer())
    fireEvent.click(
      screen.getByRole('button', { name: 'Clear search and filters' }),
    )

    await findProductRow('Meadow Runner')

    expect(router.state.location.search).toBe('?sort=name-asc')
    expect(document.activeElement).toBe(getSearch())
  })

  test('offers a retry after a failure', async () => {
    const api = stubProductsApi()
    api.products.mockReturnValue(createRefusal('INTERNAL'))

    renderPanel('/products')

    const retry = await screen.findByRole('button', { name: 'Try again' })

    api.products.mockReturnValue(createProductsAnswer())
    fireEvent.click(retry)

    const row = await findProductRow('Meadow Runner')

    expect(row.getByText('Running')).toBeDefined()
  })

  test('shows the last page after a page past it', async () => {
    const api = stubProductsApi()
    api.products.mockReturnValue(createProductsAnswer([], 21))

    const { router } = renderPanel('/products?page=9')

    await waitFor(() => expect(router.state.location.search).toBe('?page=2'))
  })

  test('is closed for a manager, who asks for nothing', async () => {
    const api = stubProductsApi(UserRole.MANAGER)

    renderPanel('/products')

    expect(await screen.findByText(CLOSED_TEXT)).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Products' })).toBeNull()
    expect(api.getOperationNames()).toEqual(['CurrentUser'])
  })

  test('shows the list to a guest', async () => {
    stubProductsApi(null)
    enterGuestView()

    renderPanel('/products')

    const row = await findProductRow('Meadow Runner')

    expect(row.getByText('Running')).toBeDefined()
    expect(screen.queryByText(CLOSED_TEXT)).toBeNull()
  })

  test('asks for the drafts alone on their tab', async () => {
    const api = stubProductsApi()
    api.products.mockReturnValue(
      createProductsAnswer([
        createProduct({ isWithdrawn: true, publishedAt: null }),
      ]),
    )

    renderPanel('/products?state=drafts')
    const row = await findProductRow('Meadow Runner')

    expect(api.products).toHaveBeenLastCalledWith(toInput({ isDraft: true }))
    expect(row.getByText('Draft')).toBeDefined()
  })

  test('leads to a new product and to every listed one', async () => {
    stubProductsApi()
    const { router } = renderPanel('/products?state=on-sale')
    const row = await findProductRow('Meadow Runner')

    const create = screen.getByRole('link', { name: 'New product' })
    const edit = row.getByRole('link', { name: 'Edit Meadow Runner' })

    expect(create.getAttribute('href')).toBe('/products/new')
    expect(edit.getAttribute('href')).toBe('/products/product-meadow')

    fireEvent.click(edit)

    await waitFor(() =>
      expect(router.state.location.state).toEqual({
        listQuery: '?state=on-sale',
      }),
    )
  })

  test('lets a guest only view', async () => {
    enterGuestView()
    stubProductsApi(null)

    renderPanel('/products')
    const row = await findProductRow('Meadow Runner')

    const create = screen.getByRole<HTMLButtonElement>('button', {
      name: 'New product',
      description: 'A guest can not add a product.',
    })

    expect(create.disabled).toBe(true)
    expect(row.getByRole('link', { name: 'View Meadow Runner' })).toBeDefined()
  })
})
