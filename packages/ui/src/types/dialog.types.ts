import type { ReactNode } from 'react'
import type { ModalProps } from './modal.types'

export interface DialogProps extends ModalProps {
  title: ReactNode
  isWide?: boolean
  isFullScreenOnPhone?: boolean
  onCloseRequest?: () => void
}
