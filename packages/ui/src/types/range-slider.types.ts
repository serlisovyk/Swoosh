export interface RangeValue {
  from: number
  to: number
}

export type RangeSide = keyof RangeValue

export interface RangeSliderProps {
  label: string
  min: number
  max: number
  step?: number
  value?: RangeValue
  defaultValue?: RangeValue
  className?: string | undefined
  formatValue: (value: number) => string
  onValueChange?: (value: RangeValue) => void
  onValueCommit?: (value: RangeValue) => void
}

export interface RangeSliderOptions {
  min: number
  max: number
  value: RangeValue | undefined
  defaultValue: RangeValue | undefined
  onValueChange: RangeSliderProps['onValueChange']
  onValueCommit: RangeSliderProps['onValueCommit']
}

export interface RangeHandleProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  valueText: string
  className: string | undefined
  onMove: (value: number) => void
  onCommit: (value: number) => void
}

export interface RangeFieldProps {
  label: string
  value: number
  formatValue: RangeSliderProps['formatValue']
  onType: (draft: string) => void
}

export type RangeFieldOptions = Omit<RangeFieldProps, 'label'>
