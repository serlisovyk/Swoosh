import type { CsvSeparator } from '@/shared/graphql/generated'

export type CsvLoader = (separator: CsvSeparator) => Promise<string | undefined>

export interface DownloadButtonProps {
  name: string
  isEmpty: boolean
  disabledReason?: string | undefined
  onLoad: CsvLoader
}
