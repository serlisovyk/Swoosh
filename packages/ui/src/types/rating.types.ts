export interface RatingProps {
  value: number
  className?: string | undefined
}

export interface RatingInputProps {
  label: string
  name: string
  defaultValue?: number
  error?: string
  required?: boolean
  disabled?: boolean
  className?: string | undefined
}
