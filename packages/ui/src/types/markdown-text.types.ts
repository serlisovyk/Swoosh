import type { ReactNode } from 'react'

export interface MarkdownLink {
  href: string
  children: ReactNode
}

export interface MarkdownTextProps {
  text: string
  renderLink: (link: MarkdownLink) => ReactNode
  renderPicture: (address: string) => ReactNode
}

export interface MarkdownNode {
  type: string
  depth?: number
  children?: MarkdownNode[]
}
