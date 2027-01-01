import type { ComponentProps, PropsWithChildren, ReactNode } from 'react'
import type { Icon } from '@swoosh/ui'
import type { CurrentUser } from '@/shared/session'
import type { GUEST_VIEWER } from '../constants'

export type MenuIcon = ComponentProps<typeof Icon>['name']

export type MenuViewer = CurrentUser['role'] | typeof GUEST_VIEWER

export interface MenuLink {
  label: string
  href: string
  icon: MenuIcon
  viewers?: MenuViewer[]
}

export interface MenuGroup {
  title?: string
  links: MenuLink[]
}

export interface UserPanelProps {
  user: CurrentUser
  logOutButton: ReactNode
}

export interface SideMenuProps extends Partial<UserPanelProps> {
  onFollow?: () => void
}

export interface ShellProps extends Partial<UserPanelProps>, PropsWithChildren {
  searchWindow?: ReactNode
  notificationBell?: ReactNode
}
