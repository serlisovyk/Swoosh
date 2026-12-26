export type SearchFormVariant = 'header' | 'drawer' | 'box'

export interface SearchFormProps {
  variant: SearchFormVariant
  onSubmit?: () => void
}

export interface PlainSearchFormProps extends SearchFormProps {
  search?: string
}
