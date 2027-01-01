export interface PlacedOrder {
  createdAt: string
  price: number
  quantity?: number
  status?: string
  paymentStatus?: string | null
  promoDiscount?: number
  deliveryPrice?: number
}
