import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { toSlug } from '@swoosh/shared'
import { ADDRESS_MESSAGES, ADDRESS_WARNING } from '@/shared/constants'
import type { CategoryInput } from '@/shared/graphql/generated'
import { checkAddress, checkName } from '@/shared/validation'
import { NAME_MESSAGES } from '../../constants'
import type { CategoryRow } from '../../types'

export function createCategoryFields(
  category: CategoryRow | undefined,
): FormItem<CategoryInput>[] {
  const nameField: FormItem<CategoryInput> = {
    type: FIELD_TYPE.TEXT,
    name: 'name',
    label: 'Name',
    autoComplete: 'off',
    required: true,
    check: checkName,
    messages: NAME_MESSAGES,
  }
  const addressField = {
    type: FIELD_TYPE.TEXT,
    name: 'slug',
    label: 'Address',
    autoComplete: 'off',
    required: true,
    check: checkAddress,
    messages: ADDRESS_MESSAGES,
  } as const

  if (!category) {
    const follows = { name: 'name', toValue: toSlug } as const

    return [nameField, { ...addressField, follows }]
  }

  const warning: FormItem<CategoryInput> = {
    type: FIELD_TYPE.CONTENT,
    key: 'warning',
    content: ({ slug }) =>
      slug !== category.slug && <p role="alert">{ADDRESS_WARNING}</p>,
  }

  return [nameField, addressField, warning]
}
