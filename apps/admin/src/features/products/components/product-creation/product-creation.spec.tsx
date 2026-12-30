import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { act, cleanup, screen, waitFor } from '@testing-library/react'
import { toast } from '@swoosh/ui'
import { UserRole } from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import type { ApiAnswer } from '@/tests/types'
import {
  chooseOption,
  createCategoriesAnswer,
  createProductAnswer,
  createRefusal,
  findInput,
  forgetGuestView,
  getInput,
  installDialogStubs,
  installPopoverStubs,
  pressPageButton,
  renderPanel,
  stubProductPageApi,
  typeInto,
} from '@/tests/utils'

const PRODUCT_ID = '0193a3a0-0000-7000-8000-000000000001'

function fillProduct() {
  typeInto('Name', 'Trail Runner')
  typeInto('Description', 'A pair for paths.')
  chooseOption(/^Category/, 'Running')
  chooseOption(/^Gender/, 'Unisex')
  typeInto('Price, $', '129.9')
  typeInto('Color 1', 'Black')
  typeInto('Sizes of color 1', '41, 40')
}

describe('The page of a new product', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('offers to create a draft', async () => {
    stubProductPageApi()

    renderPanel('/products/new')

    expect(
      await screen.findByRole('button', { name: 'Create draft' }),
    ).toBeDefined()
    expect(screen.getByText('Not created yet')).toBeDefined()
    expect(screen.getByText('Buyers do not see a draft.')).toBeDefined()
    expect(
      screen.getByText('Create the draft first, then add pairs here.'),
    ).toBeDefined()
    expect(
      screen.getByRole('heading', { level: 1, name: 'New product' }),
    ).toBeDefined()
  })

  test('creates the product and opens its page', async () => {
    const api = stubProductPageApi()
    api.create.mockReturnValue(createProductAnswer('createProduct'))
    const { router } = renderPanel('/products/new')
    await findInput('Name')

    fillProduct()
    await pressPageButton('Create draft')

    expect(api.create).toHaveBeenCalledWith({
      input: {
        name: 'Trail Runner',
        slug: 'trail-runner',
        description: 'A pair for paths.',
        categoryId: 'running',
        gender: 'UNISEX',
        price: 12_990,
        oldPrice: null,
        isNew: false,
        isHit: false,
        colors: [{ id: null, name: 'Black', hex: '#000000', sizes: [40, 41] }],
        material: null,
        country: null,
        releaseYear: null,
      },
    })

    await waitFor(() =>
      expect(router.state.location.pathname).toBe(`/products/${PRODUCT_ID}`),
    )

    expect(router.state.historyAction).toBe('REPLACE')
  })

  test('leaves a person where they went while the draft was created', async () => {
    const api = stubProductPageApi()
    const success = jest.spyOn(toast, 'success')
    const answer = Promise.withResolvers<ApiAnswer>()
    api.create.mockReturnValue(answer.promise)
    const { router } = renderPanel('/products/new')
    await findInput('Name')

    fillProduct()
    await pressPageButton('Create draft')
    await act(async () => void router.navigate('/categories'))
    await pressPageButton('Leave')
    await act(async () => {
      answer.resolve(createProductAnswer('createProduct'))
    })

    await waitFor(() => expect(success).toHaveBeenCalledWith('Draft created'))

    expect(router.state.location.pathname).toBe('/categories')
  })

  test('shows what is missing at the fields and sends nothing', async () => {
    const api = stubProductPageApi()
    renderPanel('/products/new')
    await findInput('Name')
    typeInto('Price, $', '1,5')
    typeInto('Old price, $', '-2')

    await pressPageButton('Create draft')

    expect(screen.getAllByText('Enter a name.')).toHaveLength(2)
    expect(screen.getByText('Choose a category.')).toBeDefined()
    expect(screen.getByText('Enter the sizes.')).toBeDefined()
    expect(document.activeElement).toBe(getInput('Name'))
    expect(api.create).not.toHaveBeenCalled()
  })

  test('keeps an address that was typed by hand', async () => {
    stubProductPageApi()
    renderPanel('/products/new')
    await findInput('Name')

    typeInto('Name', 'Trail Runner')

    expect(getInput('Address').value).toBe('trail-runner')

    typeInto('Address', 'runner')
    typeInto('Name', 'Road Runner')

    expect(getInput('Address').value).toBe('runner')
  })

  test('gives a new color the sizes of the one above', async () => {
    stubProductPageApi()
    renderPanel('/products/new')
    await findInput('Name')
    typeInto('Sizes of color 1', '40, 41')

    await pressPageButton('Add color')

    expect(getInput('Sizes of color 2').value).toBe('40, 41')
    expect(document.activeElement).toBe(getInput('Color 2'))
  })

  test('shows a refusal of the API at its field', async () => {
    const api = stubProductPageApi()
    api.create.mockReturnValue(
      createRefusal('BAD_USER_INPUT', { slug: 'TAKEN' }),
    )
    renderPanel('/products/new')
    await findInput('Name')
    fillProduct()

    await pressPageButton('Create draft')

    expect(screen.getByText('This address is taken')).toBeDefined()
    expect(document.activeElement).toBe(getInput('Address'))
  })

  test('says that the shop has no categories yet', async () => {
    const api = stubProductPageApi()
    api.categories.mockReturnValue(createCategoriesAnswer([]))

    renderPanel('/products/new')

    const link = await screen.findByRole('link', { name: 'Add one' })

    expect(link.getAttribute('href')).toBe('/categories')
  })

  test('switches the form off for a guest and says why', async () => {
    const api = stubProductPageApi(null)
    enterGuestView()
    renderPanel('/products/new')

    const button = await screen.findByRole<HTMLButtonElement>('button', {
      name: 'Create draft',
    })

    expect(button.disabled).toBe(true)
    expect(getInput('Name').disabled).toBe(true)
    expect(screen.getByText('A guest can not change a product.')).toBeDefined()
    expect(api.create).not.toHaveBeenCalled()
  })

  test('is closed to a manager', async () => {
    stubProductPageApi(UserRole.MANAGER)

    renderPanel('/products/new')

    expect(
      await screen.findByText('This section is for administrators only.'),
    ).toBeDefined()
    expect(screen.queryByRole('textbox')).toBeNull()
  })
})
