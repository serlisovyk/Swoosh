'use client'

import { Dialog } from '@swoosh/ui'
import { useOpen } from '@/shared/hooks'
import { SizeTable } from './size-table'
import styles from './size-guide.module.css'

export function SizeGuide() {
  const { isOpen, open, close } = useOpen()

  return (
    <>
      <button type="button" className={styles.trigger} onClick={open}>
        Size guide
      </button>
      <Dialog title="Size guide" isWide isOpen={isOpen} onClose={close}>
        <div className={styles.guide}>
          <p>
            Take a ruler or a measuring tape. Measure the length of your foot
            and find that length in the table to get your size.
          </p>
          <p>
            Stand on a clean sheet of paper. Mark the tip of your longest toe
            and the back of your heel, then measure the distance between the two
            marks.
          </p>
          <p>
            Round up to the next length in the table. For example, if your foot
            is 27.7 cm long, take the size for 28 cm.
          </p>
          <SizeTable />
        </div>
      </Dialog>
    </>
  )
}
