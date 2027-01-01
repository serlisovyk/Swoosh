import type { PropsWithChildren, ReactNode, Ref } from 'react'

export interface ListOrigin {
  listQuery: string
}

export interface BackLinkProps {
  listPath: string
  label: string
}

export interface RecordViewProps extends BackLinkProps, PropsWithChildren {
  ref?: Ref<HTMLDivElement>
}

export interface RecordHeadProps extends PropsWithChildren {
  ref?: Ref<HTMLDivElement>
}

export interface RecordColumnsProps {
  main: ReactNode
  side: ReactNode
}

export interface RecordContactsProps {
  name?: string | undefined
  email: string
  phone?: string | undefined
}

export interface RecordSectionProps extends PropsWithChildren {
  title: string
}

export interface RecordNotFoundProps {
  heading: string
  href: string
  linkLabel: string
}

export interface RecordPendingProps {
  heading: string
  errorMessage: string | undefined
  onRetry: () => Promise<void>
}
