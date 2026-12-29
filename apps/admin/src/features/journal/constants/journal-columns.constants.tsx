import type { TableColumn } from '@swoosh/ui'
import { ChangeList } from '../components/change-list'
import { SubjectCell } from '../components/subject-cell'
import { TimeCell } from '../components/time-cell'
import { readLabel, toAuthorName } from '../utils'
import type { JournalRow } from '../types'
import { ACTION_LABELS } from './journal.constants'

export const JOURNAL_COLUMNS: TableColumn<JournalRow>[] = [
  {
    id: 'time',
    header: 'Time',
    renderCell: (entry) => <TimeCell entry={entry} />,
  },
  {
    id: 'person',
    header: 'Person',
    hasLongWords: true,
    renderCell: (entry) => toAuthorName(entry.author),
  },
  {
    id: 'action',
    header: 'Action',
    renderCell: (entry) => readLabel(ACTION_LABELS, entry.action),
  },
  {
    id: 'subject',
    header: 'Subject',
    hasLongWords: true,
    renderCell: (entry) => <SubjectCell entry={entry} />,
  },
  {
    id: 'changes',
    header: 'Changes',
    hasLongWords: true,
    renderCell: (entry) => <ChangeList changes={entry.changes} />,
  },
]
