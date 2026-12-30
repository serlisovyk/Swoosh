import { Dialog, Icon, useOpen } from '@swoosh/ui'
import { SEARCH_LABEL } from '../../constants'
import type { SearchWindowProps } from '../../types'
import { SearchPanel } from '../search-panel'
import styles from './search-window.module.css'

export function SearchWindow({ viewer }: SearchWindowProps) {
  const { isOpen, open, close } = useOpen()

  return (
    <>
      <button
        type="button"
        aria-label={SEARCH_LABEL}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className={styles.button}
        onClick={open}
      >
        <Icon name="search" />
      </button>
      <Dialog
        title={SEARCH_LABEL}
        isFullScreenOnPhone
        isOpen={isOpen}
        onClose={close}
      >
        {isOpen && <SearchPanel viewer={viewer} onClose={close} />}
      </Dialog>
    </>
  )
}
