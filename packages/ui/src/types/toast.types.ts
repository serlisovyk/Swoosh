import type { MouseEvent } from 'react'
import type { TOAST_TYPE } from '@ui/constants'

export type ToastType = (typeof TOAST_TYPE)[keyof typeof TOAST_TYPE]

export interface ToastMessage {
  id: number
  type: ToastType
  text: string
}

export interface ToastCardProps {
  message: ToastMessage
  onClose: (id: number, event: MouseEvent<HTMLButtonElement>) => void
}

export interface ToastAnnouncerProps {
  messages: ToastMessage[]
}
