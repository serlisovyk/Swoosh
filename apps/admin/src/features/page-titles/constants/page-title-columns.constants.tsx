import type { TableColumn } from '@swoosh/ui'
import { PageCell } from '../components/page-cell'
import { isChanged, toShownTexts } from '../utils'
import type { PageTitleRow } from '../types'

export const PAGE_TITLE_COLUMNS: TableColumn<PageTitleRow>[] = [
  {
    id: 'page',
    header: 'Page',
    renderCell: (pageTitle) => <PageCell page={pageTitle.page} />,
  },
  {
    id: 'title',
    header: 'Title',
    hasLongWords: true,
    renderCell: (pageTitle) => toShownTexts(pageTitle.page, pageTitle).title,
  },
  {
    id: 'state',
    header: 'State',
    renderCell: (pageTitle) => (isChanged(pageTitle) ? 'Changed' : 'Default'),
  },
]
