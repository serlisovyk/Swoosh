import type { AttentionQuery } from '@/shared/graphql/generated'

export type AttentionCounts = Omit<AttentionQuery['attention'], '__typename'>

export interface AttentionLine {
  countKey: keyof AttentionCounts
  label: string
  href: string
  isAboutProducts?: boolean
}

export interface CountedLine extends AttentionLine {
  count: number
}

export interface SectionHeadingProps {
  id: string
  children: string
}

export interface AttentionLineItemProps {
  line: CountedLine
}
