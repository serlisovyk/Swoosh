import type { ReactNode } from 'react'
import type { SORT_DIRECTION } from '@ui/constants'

export type SortDirection = (typeof SORT_DIRECTION)[keyof typeof SORT_DIRECTION]

export interface TableRowData {
  id: string
}

export interface TableSort {
  columnId: string
  direction: SortDirection
}

export interface TableColumn<Row extends TableRowData> {
  id: string
  header: string
  renderCell: (row: Row) => ReactNode
  isSortable?: boolean
  isAlignedRight?: boolean
  hasLongWords?: boolean
}

export interface TableProps<Row extends TableRowData> {
  'aria-label': string
  columns: TableColumn<Row>[]
  rows: Row[]
  renderDetails?: (row: Row) => ReactNode
  sort?: TableSort | undefined
  onSortChange?: (sort: TableSort) => void
  isLoading?: boolean
  notice?: ReactNode
  className?: string | undefined
}

export interface TableColumnHeaderProps<Row extends TableRowData> {
  column: TableColumn<Row>
  sort: TableSort | undefined
  onSortChange: ((sort: TableSort) => void) | undefined
}

export interface TableRowProps<Row extends TableRowData> {
  row: Row
  columns: TableColumn<Row>[]
  details: ReactNode
}

export interface TableDetailsProps {
  columnCount: number
  children: ReactNode
}

export interface TableCellProps<Row extends TableRowData> {
  row: Row
  column: TableColumn<Row>
}

export interface TableSkeletonProps<Row extends TableRowData> {
  columns: TableColumn<Row>[]
}
