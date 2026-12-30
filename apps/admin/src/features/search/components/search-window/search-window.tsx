import { Dialog, Icon, useOpen } from '@swoosh/ui'
import { useSearchShortcut } from '../../hooks'
import { readShortcut } from '../../utils'
import { SEARCH_LABEL } from '../../constants'
import type { SearchWindowProps } from '../../types'
import { SearchPanel } from '../search-panel'
import styles from './search-window.module.css'

export function SearchWindow({ viewer }: SearchWindowProps) {
  const { isOpen, open, close } = useOpen()

  useSearchShortcut(open)

  const { label, keys } = readShortcut()
  const buttonName = `${SEARCH_LABEL} ${label}`

  return (
    <>
      <button
        type="button"
        aria-label={buttonName}
        aria-keyshortcuts={keys}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className={styles.button}
        onClick={open}
      >
        <Icon name="search" />
        <kbd className={styles.keys}>{label}</kbd>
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
