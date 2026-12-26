import type { ComponentProps, PropsWithChildren } from 'react'
import type { Icon } from '@swoosh/ui'

export interface AuthPageProps extends PropsWithChildren {
  title: string
}

export interface AuthSwitchProps extends PropsWithChildren {
  path: string
  title: string
  linkText: string
}

export interface NoticeLink {
  href: string
  label: string
}

export interface PanelNoticeProps {
  icon?: ComponentProps<typeof Icon>['name']
  title?: string
  text: string
  link?: NoticeLink
}
