import { Thumbnail } from '@/shared/components'
import type { ProductCellProps } from '../../types'
import styles from './name-cell.module.css'
import cellStyles from '@/shared/list/styles/row-cell.module.css'

export function NameCell({ product }: ProductCellProps) {
  const { name, photos } = product

  const photo = photos.find(({ sizes }) => sizes.length > 0)

  return (
    <div className={styles.product}>
      <Thumbnail url={photo?.sizes[0]?.url} />
      <span className={cellStyles.strong}>{name}</span>
    </div>
  )
}
