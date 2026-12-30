import { jest } from '@jest/globals'
import { act, fireEvent, screen } from '@testing-library/react'
import type { ProductDetails } from '@/features/products/types'
import { UserRole } from '@/shared/graphql/generated'
import type { ApiAnswer } from '../types'
import { createRefusal, createUserAnswer } from './answers.utils'
import { stubApi } from './api.utils'
import { createCategoriesAnswer, RUNNING } from './categories.utils'
import { createProductDetails } from './product-details.utils'
import { STORAGE_URL } from './product-photos.utils'

type Answer = (variables: unknown) => ApiAnswer | Promise<ApiAnswer>

export function stubProductPageApi(role: UserRole | null = UserRole.ADMIN) {
  const api = stubApi()

  const product = jest.fn<Answer>()
  const create = jest.fn<Answer>()
  const update = jest.fn<Answer>()
  const change = jest.fn<Answer>()
  const stock = jest.fn<Answer>()
  const categories = jest.fn<Answer>()
  const createUpload = jest.fn<Answer>()
  const finishUpload = jest.fn<Answer>()

  product.mockReturnValue({
    data: { adminProduct: createProductDetails() },
  })
  categories.mockReturnValue(createCategoriesAnswer([RUNNING]))

  let uploads = 0

  createUpload.mockImplementation(() =>
    createUploadAnswer(`file-${(uploads += 1)}`),
  )
  finishUpload.mockImplementation((variables) => ({
    data: {
      finishUpload: { __typename: 'UploadedFile', ...toFields(variables) },
    },
  }))

  const answers: Partial<Record<string, Answer>> = {
    AdminProduct: product,
    CreateProduct: create,
    UpdateProduct: update,
    ChangeStock: change,
    ProductStock: stock,
    Categories: categories,
    CreateUpload: createUpload,
    FinishUpload: finishUpload,
  }

  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') {
      if (!role) return createRefusal('UNAUTHORIZED')

      return createUserAnswer(role)
    }

    const answer = answers[operationName]

    if (!answer) return new Error(`The page sent ${operationName}`)

    return answer(variables)
  })

  return {
    ...api,
    product,
    create,
    update,
    change,
    stock,
    categories,
    createUpload,
    finishUpload,
  }
}

function toFields(variables: unknown) {
  if (typeof variables !== 'object') return {}

  return variables
}

function createUploadAnswer(id: string) {
  const url = `${STORAGE_URL}/${id}`

  return { data: { createUpload: { __typename: 'Upload', id, url } } }
}

export function createProductAnswer(
  operation: 'adminProduct' | 'createProduct' | 'updateProduct',
  changes: Partial<ProductDetails> = {},
) {
  return { data: { [operation]: createProductDetails(changes) } }
}

function toInputName(label: string) {
  const text = label.replaceAll('$', String.raw`\$`)

  return new RegExp(String.raw`^${text}( \*)?$`)
}

export function getInput(label: string) {
  return screen.getByRole<HTMLInputElement>('textbox', {
    name: toInputName(label),
  })
}

export async function findInput(label: string) {
  return screen.findByRole<HTMLInputElement>('textbox', {
    name: toInputName(label),
  })
}

export function typeInto(label: string, value: string) {
  fireEvent.change(getInput(label), { target: { value } })
}

export async function pressPageButton(name: string) {
  const button = await screen.findByRole('button', { name })

  await act(async () => void fireEvent.click(button))
}
