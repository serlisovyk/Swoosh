import { Select } from '@swoosh/ui'
import type { JournalToolbarProps } from '../../../types'
import styles from './journal-toolbar.module.css'

export function JournalToolbar({
  address,
  sectionOptions,
  authorOptions,
  onChange,
}: JournalToolbarProps) {
  const { section, author } = address

  return (
    <div className={styles.toolbar}>
      <Select
        label="Person"
        options={authorOptions}
        value={author}
        onValueChange={(value) => onChange({ author: value })}
        className={styles.filter}
      />
      {sectionOptions.length > 0 && (
        <Select
          label="Section"
          options={sectionOptions}
          value={section}
          onValueChange={(value) => onChange({ section: value })}
          className={styles.filter}
        />
      )}
    </div>
  )
}
