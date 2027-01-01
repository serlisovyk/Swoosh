import { FIELD_TYPE } from '@swoosh/forms'
import { FIELD_ERROR_CODE, PRODUCT_COLORS_MAX } from '@swoosh/shared'
import { SectionTitle } from '../../components/section-title'
import { checkColorName, checkSizes, findLeftOutSizes } from '../../validation'
import {
  LAST_COLOR_REASON,
  NEW_COLOR_HEX,
  PRODUCT_MESSAGES,
  SIZES_HINT,
} from '../../constants'
import type {
  ColorValues,
  ProductClassNames,
  ProductDetails,
  ProductField,
  ProductInputField,
} from '../../types'
import { findStockedSizes, formatStockReason } from '../sizes'

function findColorStock(
  product: ProductDetails | undefined,
  colorId: string,
): number[] {
  const color = product?.colors.find(({ id }) => id === colorId)

  return findStockedSizes(color?.sizes ?? [])
}

function createFieldsOfColor(
  index: number,
  color: ColorValues,
  stockedSizes: number[],
): ProductInputField[] {
  const number = index + 1
  const leftOutSizes = findLeftOutSizes(color.sizes, stockedSizes)

  return [
    {
      type: FIELD_TYPE.TEXT,
      name: `colors.${index}.name`,
      label: 'Color',
      'aria-label': `Color ${number}`,
      autoComplete: 'off',
      required: true,
      check: (name, { colors }) => checkColorName(name, colors, index),
      messages: PRODUCT_MESSAGES.colorName,
    },
    {
      type: FIELD_TYPE.COLOR,
      name: `colors.${index}.hex`,
      label: 'Shade',
      'aria-label': `Shade of color ${number}`,
    },
    {
      type: FIELD_TYPE.TEXT,
      name: `colors.${index}.sizes`,
      label: 'Sizes',
      'aria-label': `Sizes of color ${number}`,
      autoComplete: 'off',
      hint: SIZES_HINT,
      required: true,
      check: (sizes) => checkSizes(sizes, stockedSizes),
      messages: {
        ...PRODUCT_MESSAGES.sizes,
        [FIELD_ERROR_CODE.UNAVAILABLE]: formatStockReason(leftOutSizes),
      },
    },
  ]
}

export function createColorFields(
  product: ProductDetails | undefined,
  classNames: ProductClassNames,
): ProductField[] {
  return [
    {
      type: FIELD_TYPE.CONTENT,
      key: 'colors-heading',
      content: <SectionTitle title="Colors and sizes" />,
    },
    {
      type: FIELD_TYPE.LIST,
      name: 'colors',
      addLabel: 'Add color',
      itemClassName: classNames.color,
      maxItems: PRODUCT_COLORS_MAX,
      createItem: (colors) => ({
        colorId: '',
        name: '',
        hex: NEW_COLOR_HEX,
        sizes: colors.at(-1)?.sizes ?? '',
      }),
      createFields: ({ index, item }) =>
        createFieldsOfColor(index, item, findColorStock(product, item.colorId)),
      getRemoveLabel: ({ index, item }) => {
        const colorName = item.name.trim() || `color ${index + 1}`

        return `Remove ${colorName}`
      },
      getRemovalReason: ({ item, items }) => {
        if (items.length === 1) return LAST_COLOR_REASON

        const stockedSizes = findColorStock(product, item.colorId)

        if (stockedSizes.length > 0) return formatStockReason(stockedSizes)
      },
    },
  ]
}
