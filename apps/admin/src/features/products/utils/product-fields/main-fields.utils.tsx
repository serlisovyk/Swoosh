import { FIELD_TYPE } from '@swoosh/forms'
import { toSlug } from '@swoosh/shared'
import { ADDRESS_MESSAGES, ADDRESS_WARNING } from '@/shared/constants'
import { checkAddress, checkName } from '@/shared/validation'
import { SectionTitle } from '../../components/section-title'
import { checkDescription } from '../../validation'
import {
  ADDRESS_FOLLOWS_HINT,
  DESCRIPTION_ROWS,
  PRODUCT_MESSAGES,
  SHOWN_GENDERS,
} from '../../constants'
import type {
  ProductClassNames,
  ProductField,
  ProductFieldsParts,
} from '../../types'
import { createFieldGroup } from './field-group.utils'

function createAddressFields({ product }: ProductFieldsParts): ProductField[] {
  const addressField = {
    type: FIELD_TYPE.TEXT,
    name: 'slug',
    label: 'Address',
    autoComplete: 'off',
    required: true,
    check: checkAddress,
    messages: ADDRESS_MESSAGES,
  } as const

  if (!product) {
    const follows = { name: 'name', toValue: toSlug } as const

    return [{ ...addressField, follows, hint: ADDRESS_FOLLOWS_HINT }]
  }

  if (!product.publishedAt) return [addressField]

  const warning: ProductField = {
    type: FIELD_TYPE.CONTENT,
    key: 'address-warning',
    content: ({ slug }) =>
      slug !== product.slug && <p role="alert">{ADDRESS_WARNING}</p>,
  }

  return [addressField, warning]
}

export function createMainFields(
  parts: ProductFieldsParts,
  classNames: ProductClassNames,
): ProductField[] {
  const { categories, categoriesNotice, isCopy } = parts

  return [
    {
      type: FIELD_TYPE.CONTENT,
      key: 'product-heading',
      content: <SectionTitle title="Product" />,
    },
    createFieldGroup('identity', classNames.pair, [
      {
        type: FIELD_TYPE.TEXT,
        name: 'name',
        label: 'Name',
        autoComplete: 'off',
        autoFocus: isCopy,
        required: true,
        check: checkName,
        messages: PRODUCT_MESSAGES.name,
      },
      createFieldGroup(
        'address',
        classNames.section,
        createAddressFields(parts),
      ),
    ]),
    {
      type: FIELD_TYPE.TEXTAREA,
      name: 'description',
      label: 'Description',
      rows: DESCRIPTION_ROWS,
      required: true,
      check: checkDescription,
      messages: PRODUCT_MESSAGES.description,
    },
    createFieldGroup('kind', classNames.pair, [
      createFieldGroup('category', classNames.section, [
        {
          type: FIELD_TYPE.SELECT,
          name: 'categoryId',
          label: 'Category',
          placeholder: 'Choose',
          options: categories,
          required: true,
          messages: PRODUCT_MESSAGES.categoryId,
        },
        {
          type: FIELD_TYPE.CONTENT,
          key: 'categories-notice',
          content: categoriesNotice,
        },
      ]),
      {
        type: FIELD_TYPE.SELECT,
        name: 'gender',
        label: 'Gender',
        placeholder: 'Choose',
        options: SHOWN_GENDERS,
        required: true,
        messages: PRODUCT_MESSAGES.gender,
      },
    ]),
  ]
}
