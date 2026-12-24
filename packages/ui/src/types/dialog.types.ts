import type { ModalProps } from './modal.types'

export interface DialogProps extends ModalProps {
  title: string
  isWide?: boolean
}
