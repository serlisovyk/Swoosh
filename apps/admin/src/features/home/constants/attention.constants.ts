import { ROUTES } from '@/shared/config'
import type { AttentionLine } from '../types'

export const ATTENTION_TITLE = 'Needs attention'

export const NOTHING_WAITS_TEXT = 'Nothing is waiting for you.'

export const ATTENTION_HEADING_ID = 'attention-heading'

export const ATTENTION_LINES: AttentionLine[] = [
  {
    countKey: 'processingOrderCount',
    label: 'Orders to send',
    href: `${ROUTES.ORDERS}?status=processing`,
  },
  {
    countKey: 'failedRefundCount',
    label: 'Refunds that failed',
    href: `${ROUTES.ORDERS}?payment=refund-failed`,
  },
  {
    countKey: 'pendingReviewCount',
    label: 'Reviews to check',
    href: ROUTES.REVIEWS,
  },
  {
    countKey: 'newIndividualOrderCount',
    label: 'New custom orders',
    href: `${ROUTES.CUSTOM_ORDERS}?status=new`,
  },
  {
    countKey: 'newContactRequestCount',
    label: 'New messages',
    href: `${ROUTES.MESSAGES}?status=new`,
  },
  {
    countKey: 'soldOutProductCount',
    label: 'Products sold out',
    href: `${ROUTES.PRODUCTS}?state=on-sale&stock=sold-out`,
    isAboutProducts: true,
  },
  {
    countKey: 'lowStockProductCount',
    label: 'Products running low',
    href: `${ROUTES.PRODUCTS}?state=on-sale&stock=low`,
    isAboutProducts: true,
  },
]
