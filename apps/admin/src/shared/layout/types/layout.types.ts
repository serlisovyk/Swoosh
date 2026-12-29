import type { ComponentProps, PropsWithChildren, ReactNode } from 'react'
import type { Icon } from '@swoosh/ui'
import type { CurrentUser } from '@/shared/session'

export type MenuIcon = ComponentProps<typeof Icon>['name']

export interface MenuLink {
  label: string
  href: string
  icon: MenuIcon
  isStaffOnly?: boolean
}

export interface MenuGroup {
  title: string
  links: MenuLink[]
}

export interface UserPanelProps {
  user: CurrentUser
  logOutButton: ReactNode
}

export interface SideMenuProps extends Partial<UserPanelProps> {
  onFollow?: () => void
}

export interface ShellProps
  extends Partial<UserPanelProps>, PropsWithChildren {}
