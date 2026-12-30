import { useState } from 'react'
import { PAGE_STOCK_HINT } from '../../constants'
import type { ProductStockProps } from '../../types'
import { SectionTitle } from '../section-title'
import { StockEditor } from '../stock-editor'
import styles from './product-stock.module.css'

export function ProductStock({ product, onUnsavedChange }: ProductStockProps) {
  const [isSaving, setIsSaving] = useState(false)

  return (
    <section aria-label="Stock" className={styles.stock}>
      <SectionTitle title="Stock" />
      <StockEditor
        product={product}
        hint={PAGE_STOCK_HINT}
        onUnsavedChange={onUnsavedChange}
        isSaving={isSaving}
        onSavingChange={(_productId, isRunning) => setIsSaving(isRunning)}
      />
    </section>
  )
}
