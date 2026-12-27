export interface StandInSession {
  id: string
  object: 'checkout.session'
  url: string
  status: 'open' | 'complete' | 'expired'
  payment_status: 'unpaid' | 'paid'
  payment_intent: string
  amount_total: number
  currency: string | null
  success_url: string | null
  cancel_url: string | null
}
