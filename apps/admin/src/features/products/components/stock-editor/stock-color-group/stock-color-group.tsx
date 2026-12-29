import type { StockColorProps } from '../../../types'
import { StockSizeLine } from './stock-size-line'
import styles from './stock-color-group.module.css'

export function StockColorGroup({
  color,
  draft,
  isGuest,
  isSaving,
}: StockColorProps) {
  const { name, sizes } = color

  return (
    <fieldset className={styles.color}>
      <legend className={styles.name}>{name}</legend>
      {sizes.map((size) => (
        <StockSizeLine
          key={size.id}
          colorName={name}
          size={size}
          draft={draft}
          isGuest={isGuest}
          isSaving={isSaving}
        />
      ))}
    </fieldset>
  )
}
