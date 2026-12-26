import type { ReactNode } from 'react'
import type { ModalProps } from './modal.types'

export interface DialogProps extends ModalProps {
  title: ReactNode
  isWide?: boolean
  onCloseRequest?: () => void
}
