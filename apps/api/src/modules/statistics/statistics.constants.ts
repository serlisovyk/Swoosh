import { STOCK_LEVEL } from '@/modules/catalog/products'
import { ORDER_STATUS, PAYMENT_STATUS } from '@/modules/sales/orders'
import { minutes } from '@/shared/utils'

export const STATISTICS_DAYS_MAX = 366

export const STATISTICS_LIMIT = { limit: 30, ttl: minutes(1) }

export const PROCESSING_ORDERS = { status: ORDER_STATUS.PROCESSING }

export const FAILED_REFUNDS = { paymentStatus: PAYMENT_STATUS.REFUND_FAILED }

export const LOW_STOCK_PRODUCTS = {
  isWithdrawn: false,
  stock: STOCK_LEVEL.LOW,
}

export const SOLD_OUT_PRODUCTS = {
  isWithdrawn: false,
  stock: STOCK_LEVEL.SOLD_OUT,
}
