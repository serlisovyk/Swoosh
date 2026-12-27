import type { ComponentProps } from 'react'
import type { Breadcrumbs } from '@swoosh/ui'
import type { SCHEMA_CONTEXT } from '../constants'

export type PageBreadcrumbsProps = Pick<
  ComponentProps<typeof Breadcrumbs>,
  'links' | 'current'
>

export interface JsonLdProps {
  data: object
}

export interface BreadcrumbsData {
  '@context': typeof SCHEMA_CONTEXT
  '@type': 'BreadcrumbList'
  itemListElement: BreadcrumbItem[]
}

export interface BreadcrumbItem {
  '@type': 'ListItem'
  position: number
  name: string
  item?: string
}
