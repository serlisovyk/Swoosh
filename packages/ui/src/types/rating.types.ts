export interface RatingProps {
  value: number
  className?: string
}

export interface RatingInputProps {
  label: string
  name: string
  defaultValue?: number
  error?: string
  required?: boolean
  disabled?: boolean
  className?: string
}
