export type RangeSide = keyof RangeValue

export type RangeFieldOptions = Omit<RangeFieldProps, 'label'>

export interface RangeValue {
  from: number
  to: number
}

export interface RangeSliderProps {
  label: string
  min: number
  max: number
  value?: RangeValue
  className?: string | undefined
  formatValue: (value: number) => string
  onValueCommit?: (value: RangeValue) => void
}

export interface RangeSliderOptions {
  min: number
  max: number
  value: RangeValue | undefined
  onValueCommit: RangeSliderProps['onValueCommit']
}

export interface RangeHandleProps {
  label: string
  value: number
  min: number
  max: number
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
