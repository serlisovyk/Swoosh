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
import { PhotoState } from '@/shared/graphql/generated'
import {
  chooseFiles,
  createImageFile,
  createProductAnswer,
  createSavedPhoto,
  describePhoto,
  findInput,
  getDescriptions,
  getPicture,
  installDialogStubs,
  installPopoverStubs,
  pressPageButton,
  renderPanel,
  stubPreviews,
  stubProductPageApi,
  stubStorage,
  typeInto,
} from '@/tests/utils'

const PRODUCT_ID = '0193a3a0-0000-7000-8000-000000000001'
const NO_PHOTOS_QUESTION = 'Publish without photos?'
const THREE = ['side', 'top', 'sole'].map((name) => createSavedPhoto(name))

async function openProduct(photos = THREE) {
  stubPreviews()

  const api = stubProductPageApi()
  const put = stubStorage()

  api.product.mockReturnValue(createProductAnswer('adminProduct', { photos }))
  api.update.mockReturnValue(
    createProductAnswer('updateProduct', { photos, version: 2 }),
  )

  const panel = renderPanel(`/products/${PRODUCT_ID}`)

  await findInput('Name')

  return { api, put, ...panel }
}

async function press(name: string) {
  const button = screen.getByRole('button', { name })

  button.focus()
  await act(async () => void fireEvent.click(button))
}

function toSaved(...names: string[]) {
  return names.map((fileId) => ({ fileId, alt: fileId }))
}

function getFocusedName() {
  return document.activeElement?.getAttribute('aria-label')
}

describe('Saving the photos of a product', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('moves a photo by its buttons and keeps the focus on it', async () => {
    await openProduct()

    await press('Move photo 1 down')

    expect(getDescriptions()).toEqual(['top', 'side', 'sole'])
    expect(getFocusedName()).toBe('Move photo 2 down')
    expect(screen.getByText('side, 2 of 3')).toBeDefined()

    await press('Move photo 2 down')

    expect(getFocusedName()).toBe('Move photo 3 up')

    await press('Make main, photo 3')

    expect(getDescriptions()).toEqual(['side', 'top', 'sole'])
    expect(getFocusedName()).toBe('Move photo 1 down')
    expect(screen.getByText('side, 1 of 3')).toBeDefined()
  })

  test('moves the focus to a neighbour of a removed photo', async () => {
    await openProduct()

    await press('Remove photo 2')

    expect(getDescriptions()).toEqual(['side', 'sole'])
    expect(getFocusedName()).toBe('Remove photo 2')

    await press('Remove photo 2')

    expect(getFocusedName()).toBe('Remove photo 1')

    await press('Remove photo 1')

    expect(document.activeElement?.textContent).toBe('Add photos')
  })

  test('saves the whole list in the new order with the descriptions', async () => {
    const { api } = await openProduct()
    await chooseFiles(createImageFile('heel.png'))
    describePhoto(4, ' The heel ')
    await press('Make main, photo 4')
    await press('Remove photo 3')

    await pressPageButton('Save draft')

    expect(api.update).toHaveBeenCalledWith({
      id: PRODUCT_ID,
      input: {
        version: 1,
        photos: [
          { fileId: 'file-1', alt: 'The heel' },
          ...toSaved('side', 'sole'),
        ],
      },
    })
  })

  test('removes all photos with an empty list', async () => {
    const { api } = await openProduct([createSavedPhoto('side')])
    await press('Remove photo 1')

    await pressPageButton('Save draft')

    expect(api.update).toHaveBeenCalledWith({
      id: PRODUCT_ID,
      input: { version: 1, photos: [] },
    })
  })

  test('leaves the photos alone when only another field changed', async () => {
    const { api } = await openProduct()
    typeInto('Name', 'Road Runner')

    await pressPageButton('Save draft')

    expect(api.update).toHaveBeenCalledWith({
      id: PRODUCT_ID,
      input: { name: 'Road Runner', version: 1 },
    })
  })

  test('stops the save at a photo without a description', async () => {
    const { api } = await openProduct()
    await chooseFiles(createImageFile('heel.png'))

    await pressPageButton('Save draft')

    const field = screen.getByRole('textbox', {
      name: 'Description of photo 4',
    })

    expect(api.update).not.toHaveBeenCalled()
    expect(screen.getByText('Enter a description.')).toBeDefined()
    expect(document.activeElement).toBe(field)

    describePhoto(4, 'The heel')

    expect(screen.queryByText('Enter a description.')).toBeNull()
  })

  test.each([
    [
      'still sent',
      new Promise<Response>(() => {}),
      'Wait until the photos are sent, then save.',
    ],
    [
      'not sent',
      Promise.resolve(new Response(null, { status: 500 })),
      'This photo was not sent. Try again or remove it.',
    ],
  ])('stops the save while a file is %s', async (_case, answer, problem) => {
    const { api, put } = await openProduct()
    put.mockReturnValue(answer)
    await chooseFiles(createImageFile('heel.png'))
    describePhoto(4, 'The heel')

    await pressPageButton('Save draft')

    expect(api.update).not.toHaveBeenCalled()
    expect(screen.getByText(problem)).toBeDefined()
    expect(document.activeElement?.getAttribute('aria-label')).toBe(
      'Description of photo 4',
    )
  })

  test('keeps the picture from the computer until the copies are made', async () => {
    const { api } = await openProduct([])
    api.update.mockReturnValue(
      createProductAnswer('updateProduct', {
        version: 2,
        photos: [
          createSavedPhoto('file-1', {
            alt: 'The heel',
            state: PhotoState.PENDING,
            sizes: [],
          }),
        ],
      }),
    )
    await chooseFiles(createImageFile('heel.png'))
    describePhoto(1, 'The heel')

    await pressPageButton('Save draft')

    expect(screen.getByText('Processing')).toBeDefined()
    expect(getPicture(1)).toBe('blob:preview-1')
    expect(screen.queryByText('No changes to save')).toBeNull()
  })

  test('asks before unsaved photos are left behind', async () => {
    const { router } = await openProduct()
    await press('Move photo 1 down')

    fireEvent.click(screen.getByRole('link', { name: 'Back to products' }))

    await screen.findByRole('dialog', { name: 'Leave without saving?' })

    expect(router.state.location.pathname).toBe(`/products/${PRODUCT_ID}`)
  })

  test('asks nothing before leaving after a save', async () => {
    const { api, router } = await openProduct()
    api.update.mockReturnValue(
      createProductAnswer('updateProduct', {
        version: 2,
        photos: THREE.toReversed(),
      }),
    )
    await press('Make main, photo 3')
    await press('Move photo 2 down')

    await pressPageButton('Save draft')
    fireEvent.click(screen.getByRole('link', { name: 'Back to products' }))

    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/products'),
    )
  })

  test.each([
    ['no photo', []],
    [
      'only a photo that can not be processed',
      [createSavedPhoto('side', { state: PhotoState.FAILED, sizes: [] })],
    ],
  ])('asks before publishing with %s', async (_case, photos) => {
    await openProduct(photos)

    await pressPageButton('Publish')

    expect(
      screen.getByRole('dialog', { name: NO_PHOTOS_QUESTION }),
    ).toBeDefined()
  })

  test('publishes with a photo that waits to be processed', async () => {
    const { api } = await openProduct([])
    await chooseFiles(createImageFile('heel.png'))
    describePhoto(1, 'The heel')

    await pressPageButton('Publish')

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.update).toHaveBeenCalledWith({
      id: PRODUCT_ID,
      input: {
        isWithdrawn: false,
        version: 1,
        photos: [{ fileId: 'file-1', alt: 'The heel' }],
      },
    })
  })

  test('says that a saved photo is gone', async () => {
    const { api } = await openProduct()
    api.update.mockReturnValue({
      errors: [
        { message: 'File not found', extensions: { code: 'NOT_FOUND' } },
      ],
    })
    await press('Move photo 1 down')

    await pressPageButton('Save draft')

    expect(screen.getByText('We could not find this.')).toBeDefined()
  })

  test('sends again a file that waited too long', async () => {
    const { api } = await openProduct()
    api.update.mockReturnValueOnce({
      errors: [
        { message: 'File not found', extensions: { code: 'NOT_FOUND' } },
      ],
    })
    await chooseFiles(createImageFile('heel.png'))
    describePhoto(4, 'The heel')
    typeInto('Name', 'Road Runner')

    await pressPageButton('Save draft')

    expect(screen.getByText('This file waited too long.')).toBeDefined()
    expect((await findInput('Name')).value).toBe('Road Runner')

    await press('Try again')
    await pressPageButton('Save draft')

    expect(api.update).toHaveBeenLastCalledWith({
      id: PRODUCT_ID,
      input: {
        name: 'Road Runner',
        version: 1,
        photos: [
          ...toSaved('side', 'top', 'sole'),
          { fileId: 'file-2', alt: 'The heel' },
        ],
      },
    })
  })
})
