export type ApiAnswer = Record<string, unknown> | Error

export type OrderOverrides = Record<string, unknown>

export type JournalOverrides = Record<string, unknown>

export type LeadOverrides = Record<string, unknown>

export type ReviewOverrides = Record<string, unknown>

export type ProductOverrides = Record<string, unknown>

export type PromoCodeOverrides = Record<string, unknown>

export type ColorStocks = Record<string, Record<number, number>>

export type NotificationOverrides = Record<string, unknown>

export interface ApiCall {
  url: string
  operationName: string
  variables: unknown
  headers: unknown
  credentials: string
}

export interface OrdersAnswerParts {
  items?: Record<string, unknown>[]
  total?: number
  processing?: number
  sent?: number
  completed?: number
  cancelled?: number
}

export interface LeadsAnswerParts {
  items?: Record<string, unknown>[]
  total?: number
  counts?: Record<string, number>
}

export interface ReviewsAnswerParts {
  items?: object[]
  total?: number
}

export interface SearchAnswerParts {
  orders?: object[]
  customers?: object[] | null
  individualOrders?: object[]
  contactRequests?: object[]
  products?: object[] | null
  totals?: Record<string, number>
}

export interface StatisticsAnswerParts {
  days?: number
  today?: Record<string, number>
  totals?: Record<string, number>
  previousTotals?: Record<string, number>
}
