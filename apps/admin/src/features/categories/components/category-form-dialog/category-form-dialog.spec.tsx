import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, screen, within } from '@testing-library/react'
import { enterGuestView } from '@/shared/session'
import {
  createCategory,
  createRefusal,
  findCategoryRow,
  forgetGuestView,
  getButtonByName,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  RUNNING,
  stubCategoriesApi,
} from '@/tests/utils'

async function openForm(button: string) {
  await findCategoryRow('Running')

  fireEvent.click(getButtonByName(button))

  const dialog = within(screen.getByRole('dialog'))

  const name = dialog.getByRole<HTMLInputElement>('textbox', { name: /^Name/ })
  const address = dialog.getByRole<HTMLInputElement>('textbox', {
    name: /^Address/,
  })

  return { dialog, name, address }
}

function closeForm() {
  const dialog = within(screen.getByRole('dialog'))
  const [close] = dialog.getAllByRole('button', { name: 'Close' })

  if (!close) throw new Error('No button closes the form')

  fireEvent.click(close)
}

function type(input: HTMLElement, value: string) {
  fireEvent.change(input, { target: { value } })
}

describe('CategoryFormDialog', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('creates a category whose address follows the name', async () => {
    const api = stubCategoriesApi()
    api.change.mockReturnValue({
      data: { createCategory: createCategory('Trail') },
    })

    renderPanel('/categories')
    const { dialog, name, address } = await openForm('New category')
    type(name, 'Trail Running!')

    expect(address.value).toBe('trail-running')

    fireEvent.click(dialog.getByRole('button', { name: 'Create' }))

    expect(await screen.findAllByText('Category created')).not.toHaveLength(0)
    expect(await findCategoryRow('Trail')).toBeDefined()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.categories).toHaveBeenCalledTimes(1)
    expect(api.change).toHaveBeenCalledWith('CreateCategory', {
      input: { name: 'Trail Running!', slug: 'trail-running' },
    })
  })

  test('leaves an address that the person wrote', async () => {
    stubCategoriesApi()

    renderPanel('/categories')
    const { name, address } = await openForm('New category')
    type(name, 'Trail')
    type(address, 'paths')
    type(name, 'Trail Running')

    expect(address.value).toBe('paths')
  })

  test('asks for an address when the name gives none', async () => {
    const api = stubCategoriesApi()

    renderPanel('/categories')
    const { dialog, name, address } = await openForm('New category')
    type(name, 'Кросівки')

    fireEvent.click(dialog.getByRole('button', { name: 'Create' }))

    expect(await dialog.findByText('Enter an address.')).toBeDefined()
    expect(address.value).toBe('')
    expect(api.change).not.toHaveBeenCalled()
  })

  test.each([
    ['name', 'a'.repeat(101), 'A name has up to 100 characters.'],
    [
      'address',
      'Trail Paths',
      'Use small Latin letters, digits and single hyphens.',
    ],
    ['address', 'a'.repeat(101), 'An address has up to 100 characters.'],
  ])('refuses a wrong %s before it is sent', async (field, value, message) => {
    const api = stubCategoriesApi()

    renderPanel('/categories')
    const form = await openForm('New category')
    type(form.name, 'Trail')
    type(field === 'name' ? form.name : form.address, value)

    fireEvent.click(form.dialog.getByRole('button', { name: 'Create' }))

    expect(await form.dialog.findByText(message)).toBeDefined()
    expect(api.change).not.toHaveBeenCalled()
  })

  test('shows what the API refuses at the fields', async () => {
    const api = stubCategoriesApi()
    api.change.mockReturnValue(
      createRefusal('VALIDATION_FAILED', { name: 'TAKEN', slug: 'TAKEN' }),
    )

    renderPanel('/categories')
    const { dialog, name } = await openForm('New category')
    type(name, 'Running')

    fireEvent.click(dialog.getByRole('button', { name: 'Create' }))

    expect(await dialog.findByText('This name is taken')).toBeDefined()
    expect(dialog.getByText('This address is taken')).toBeDefined()
    expect(screen.getByRole('dialog')).toBeDefined()
  })

  test('shows any other refusal above the button', async () => {
    const api = stubCategoriesApi()
    api.change.mockReturnValue(createRefusal('INTERNAL'))

    renderPanel('/categories')
    const { dialog, name } = await openForm('New category')
    type(name, 'Trail')

    fireEvent.click(dialog.getByRole('button', { name: 'Create' }))

    expect(await dialog.findByRole('alert')).toBeDefined()
    expect(name.value).toBe('Trail')
  })

  test('sends once, and stays open while it sends', async () => {
    const api = stubCategoriesApi()
    api.change.mockReturnValue(new Promise(() => {}))

    renderPanel('/categories')
    const { dialog, name } = await openForm('New category')
    type(name, 'Trail')
    const submit = dialog.getByRole('button', { name: 'Create' })

    fireEvent.click(submit)
    await dialog.findByRole('button', { busy: true })
    fireEvent.click(submit)
    closeForm()

    expect(screen.getByRole('dialog')).toBeDefined()
    expect(api.change).toHaveBeenCalledTimes(1)
  })

  test('changes a category and keeps its address by the name', async () => {
    const api = stubCategoriesApi()
    api.change.mockReturnValue({
      data: { updateCategory: { ...RUNNING, name: 'Road' } },
    })

    renderPanel('/categories')
    const { dialog, name, address } = await openForm('Edit Running')

    expect(address.value).toBe('running')

    type(name, 'Road')

    expect(address.value).toBe('running')

    fireEvent.click(dialog.getByRole('button', { name: 'Save' }))

    expect(await screen.findAllByText('Category saved')).not.toHaveLength(0)
    expect(await findCategoryRow('Road')).toBeDefined()
    expect(api.change).toHaveBeenCalledWith('UpdateCategory', {
      id: 'running',
      input: { name: 'Road', slug: 'running' },
    })
  })

  test('warns that links to the old address stop working', async () => {
    stubCategoriesApi()
    const warning = 'Links to the old address will stop working.'

    renderPanel('/categories')
    const { dialog, address } = await openForm('Edit Running')

    expect(dialog.queryByText(warning)).toBeNull()

    type(address, 'road')

    expect(dialog.getByText(warning)).toBeDefined()

    type(address, 'running')

    expect(dialog.queryByText(warning)).toBeNull()
  })

  test('opens each form anew', async () => {
    stubCategoriesApi()

    renderPanel('/categories')
    const first = await openForm('Edit Running')
    type(first.name, 'Draft')
    closeForm()

    const { name, address } = await openForm('New category')

    expect(name.value).toBe('')
    expect(address.value).toBe('')
  })

  test('reads the list again when the category is gone', async () => {
    const api = stubCategoriesApi()
    api.change.mockReturnValue(createRefusal('NOT_FOUND'))

    renderPanel('/categories')
    const { dialog } = await openForm('Edit Running')

    fireEvent.click(dialog.getByRole('button', { name: 'Save' }))

    expect(await dialog.findByRole('alert')).toBeDefined()
    expect(api.categories).toHaveBeenCalledTimes(2)
  })

  test('lets a guest open no form', async () => {
    stubCategoriesApi(null)
    enterGuestView()

    renderPanel('/categories')
    await findCategoryRow('Running')

    expect(getButtonByName('New category').disabled).toBe(true)
    expect(getButtonByName('Edit Running').disabled).toBe(true)
  })
})
