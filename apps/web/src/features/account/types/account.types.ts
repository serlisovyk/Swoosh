import type { ComponentProps } from 'react'
import type { Icon } from '@swoosh/ui'
import type { AddressInput } from '@/shared/graphql/generated'

export type AccountIconName = ComponentProps<typeof Icon>['name']

export type AccountMenuLook = 'column' | 'tiles'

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

export interface LoadFailureProps {
  message: string
  onRetry: () => Promise<void>
}

export interface AddressFieldsProps {
  values: AddressInput
  messages: Partial<Record<string, string>>
}
