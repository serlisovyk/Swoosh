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
