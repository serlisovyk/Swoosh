import type { ComponentProps, PropsWithChildren } from 'react'
import type { Icon } from '@swoosh/ui'
import type { ApiFailure } from '@/shared/apollo'
import type { NewUserInput } from '@/shared/graphql/generated'

export type ConfirmLink = (token: string) => Promise<ApiFailure | undefined>

export interface NewPasswordValues {
  password: string
  repeatPassword: string
}

export interface RegisterValues extends NewUserInput {
  name: string
  phone: string
  repeatPassword: string
  consent: boolean
}

export interface AuthPageProps extends PropsWithChildren {
  title: string
}

export interface AuthSwitchProps extends PropsWithChildren {
  path: string
  title: string
  linkText: string
}

interface NoticeLink {
  href: string
  label: string
}

export interface PanelNoticeProps {
  icon?: ComponentProps<typeof Icon>['name']
  title?: string
  text: string
  link?: NoticeLink
}

export interface LinkConfirmationTexts {
  INTRO: string
  BUTTON: string
  GUEST: string
  DONE: PanelNoticeProps
  DEAD_LINK: PanelNoticeProps
  TAKEN?: PanelNoticeProps
}

export interface LinkConfirmationProps {
  texts: LinkConfirmationTexts
  isConfirming: boolean
  onConfirm: ConfirmLink
}
