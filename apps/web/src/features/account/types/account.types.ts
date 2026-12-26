import type { ComponentProps, PropsWithChildren } from 'react'
import type { CodeMessages, FIELD_TYPE } from '@swoosh/forms'
import type { FieldErrorCode } from '@swoosh/shared'
import type { Icon } from '@swoosh/ui'
import type { AddressDataFragment } from '@/shared/graphql/generated'

export type AccountIconName = ComponentProps<typeof Icon>['name']

export type AccountMenuLook = 'column' | 'tiles'

export type Address = AddressDataFragment

export type AddressFieldName = keyof Omit<Address, '__typename'>

export interface AddressField {
  type: typeof FIELD_TYPE.TEXT
  name: AddressFieldName
  label: string
  autoComplete: string
  placeholder: string
  className?: string | undefined
  check: (value: string) => FieldErrorCode | undefined
  messages: CodeMessages
}

export interface ProfileValues {
  name: string
  phone: string
}

export interface PasswordChangeValues {
  currentPassword: string
  password: string
  repeatPassword: string
}

export interface AccountLink {
  label: string
  href: string
  icon: AccountIconName
}

export interface AccountMenuListProps {
  look: AccountMenuLook
  onChoose?: () => void
}

export interface AccountMenuLinkProps {
  link: AccountLink
  className: string | undefined
  onChoose: (() => void) | undefined
}

export interface LogOutButtonProps {
  className: string | undefined
  onClick: (() => void) | undefined
}

export interface EmailNoticeProps {
  text?: string
}

export interface AddressPanelProps extends PropsWithChildren {
  title: string | undefined
}

export interface EmptyAddressProps {
  onAdd: () => void
}

export interface SavedAddressProps {
  address: Address
  isDeleting: boolean
  onEdit: () => void
  onDelete: () => Promise<void>
}

export interface AddressFormProps {
  address: Address | undefined
  onClose: () => void
}
