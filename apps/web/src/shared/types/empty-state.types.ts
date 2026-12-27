import type { ComponentProps, PropsWithChildren } from 'react'
import type { Heading, Icon } from '@swoosh/ui'

export interface EmptyStateProps extends PropsWithChildren {
  icon: ComponentProps<typeof Icon>['name']
  title: string
  headingLevel: ComponentProps<typeof Heading>['level']
}
