import type { TOAST_TYPE } from '@ui/constants'

export type ToastType = (typeof TOAST_TYPE)[keyof typeof TOAST_TYPE]

export interface ToastMessage {
  id: number
  type: ToastType
  text: string
}
