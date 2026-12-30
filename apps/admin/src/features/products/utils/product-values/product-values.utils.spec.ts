import { describe, expect, test } from '@jest/globals'
import { createProductDetails } from '@/tests/utils/product-details.utils'
import {
  toFormValues,
  toProductChanges,
  toProductInput,
} from './product-values.utils'

const PRODUCT = createProductDetails()

describe('toFormValues', () => {
  test('starts an empty form with one black color', () => {
    expect(toFormValues()).toEqual({
      name: '',
      slug: '',
      description: '',
      categoryId: '',
      gender: '',
      price: '',
      oldPrice: '',
      isNew: false,
      isHit: false,
      colors: [{ colorId: '', name: '', hex: '#000000', sizes: '' }],
      material: '',
      country: '',
      releaseYear: '',
    })
  })

  test('writes a product as a person would type it', () => {
    expect(toFormValues(PRODUCT)).toMatchObject({
      categoryId: 'category-running',
      price: '129.90',
      oldPrice: '',
      releaseYear: '2025',
      country: '',
      colors: [
        { colorId: 'color-black', name: 'Black', sizes: '40, 41' },
        { colorId: 'color-sand', name: 'Sand', hex: '#d8c7a3', sizes: '42.5' },
      ],
    })
  })
})

describe('toProductInput', () => {
  test('turns the texts into what the API takes', () => {
    const input = toProductInput({
      ...toFormValues(PRODUCT),
      name: '  Trail 2 ',
      price: '19.99',
      oldPrice: ' 25 ',
      material: '  ',
      releaseYear: '',
      colors: [{ colorId: '', name: ' Moss ', hex: '#8A9A5B', sizes: '43 41' }],
    })

    expect(input).toMatchObject({
      name: 'Trail 2',
      price: 1999,
      oldPrice: 2500,
      material: null,
      releaseYear: null,
      colors: [{ id: null, name: 'Moss', hex: '#8a9a5b', sizes: [41, 43] }],
    })
  })
})

describe('toProductChanges', () => {
  test('finds nothing in an untouched form', () => {
    expect(toProductChanges(toFormValues(PRODUCT), PRODUCT)).toEqual({})
  })

  test('takes no notice of how a value was typed', () => {
    const values = toFormValues(PRODUCT)

    const retyped = {
      ...values,
      name: ` ${values.name} `,
      price: '129.9',
      colors: values.colors.map((color) => ({
        ...color,
        sizes: color.sizes.split(', ').toReversed().join(' '),
      })),
    }

    expect(toProductChanges(retyped, PRODUCT)).toEqual({})
  })

  test('takes no notice of the order of the colors', () => {
    const values = toFormValues(PRODUCT)

    const reordered = { ...values, colors: values.colors.toReversed() }

    expect(toProductChanges(reordered, PRODUCT)).toEqual({})
  })

  test('gives only the fields that differ', () => {
    const values = { ...toFormValues(PRODUCT), price: '99', isHit: true }

    expect(toProductChanges(values, PRODUCT)).toEqual({
      price: 9900,
      isHit: true,
    })
  })

  test('sends every color when one of them differs', () => {
    const values = toFormValues(PRODUCT)
    const renamed = values.colors.map((color, index) =>
      index === 0 ? { ...color, name: 'Night' } : color,
    )

    const changes = toProductChanges({ ...values, colors: renamed }, PRODUCT)

    expect(changes).toEqual({
      colors: [
        { id: 'color-black', name: 'Night', hex: '#000000', sizes: [40, 41] },
        { id: 'color-sand', name: 'Sand', hex: '#d8c7a3', sizes: [42.5] },
      ],
    })
  })
})
