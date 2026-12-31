export interface CheckedValues {
  text: string
  password: string
  agreed: boolean
}

export interface OrderValues {
  email: string
  password: string
  comment: string
  method: string
  consent: boolean
  address: { city: string }
}

export interface StoryValues {
  name: string
  email: string
  password: string
  phone: string
  comment: string
  delivery: string
  shop: string
  consent: boolean
}

export interface PageValues {
  isHidden?: boolean
  title: string
  address: string
}

export interface EventValues {
  startsAt: string
}

export interface ShoeValues {
  gender: string
  shade: string
}

export interface PaletteColor {
  name: string
  hex: string
}

export interface PaletteValues {
  title: string
  colors: PaletteColor[]
}
