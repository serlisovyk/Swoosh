import { Icon } from '@swoosh/ui'
import { Thumbnail } from '@/shared/components'
import { toEditorId } from '../../utils'
import type { NameCellProps } from '../../types'
import styles from './name-cell.module.css'

export function NameCell({ product, isOpen, onToggle }: NameCellProps) {
  const { id, name, photos } = product

  const photo = photos.find(({ sizes }) => sizes.length > 0)

  return (
    <div className={styles.product}>
      <Thumbnail url={photo?.sizes[0]?.url} />
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? toEditorId(id) : undefined}
        className={styles.toggle}
        onClick={() => onToggle(id)}
      >
        {name}
        <Icon name={isOpen ? 'chevron-up' : 'chevron-down'} />
      </button>
    </div>
  )
}
