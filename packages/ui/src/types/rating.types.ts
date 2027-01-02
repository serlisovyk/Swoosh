import type { ComponentPropsWithRef } from 'react'

export interface RatingProps {
  value: number
  className?: string | undefined
}

export interface RatingInputProps extends Pick<
  ComponentPropsWithRef<'input'>,
  'ref' | 'onChange' | 'onBlur'
> {
  label: string
  name: string
  defaultValue?: number
  error?: string
  required?: boolean
  disabled?: boolean
  className?: string | undefined
}

export interface RatingStarProps {
  star: number
  rating: number
}

export interface RatingRadioProps extends Pick<
  RatingInputProps,
  'name' | 'ref' | 'onChange' | 'onBlur'
> {
  star: number
  defaultChecked: boolean
}
