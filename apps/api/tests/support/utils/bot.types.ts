export type TelegramCall = (
  method: string,
  payload: object,
  options?: { signal?: AbortSignal },
) => Promise<unknown>

export interface DayOrder {
  prices: number[]
  quantity?: number
  promoDiscount?: number
  deliveryPrice?: number
  status?: string
  paymentStatus?: string | null
  daysAgo?: number
}
