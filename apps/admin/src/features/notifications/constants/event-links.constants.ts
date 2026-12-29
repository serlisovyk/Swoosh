import { ROUTES } from '@/shared/config'
import { NotificationEvent } from '@/shared/graphql/generated'
import type { EventLink } from '../types'

export const EVENT_LINKS: Record<NotificationEvent, EventLink> = {
  [NotificationEvent.ORDER_PLACED]: {
    toText: (number) => `New order ${number}`,
    toPath: ROUTES.ORDER,
  },
  [NotificationEvent.INDIVIDUAL_ORDER_SENT]: {
    toText: () => 'New custom order request',
    toPath: ROUTES.CUSTOM_ORDER,
  },
  [NotificationEvent.CONTACT_REQUEST_SENT]: {
    toText: () => 'New message',
    toPath: ROUTES.MESSAGE,
  },
  [NotificationEvent.REVIEW_PENDING]: {
    toText: (product) => `Review of ${product} to check`,
    toPath: () => ROUTES.REVIEWS,
  },
  [NotificationEvent.REFUND_FAILED]: {
    toText: (number) => `Refund failed for order ${number}`,
    toPath: ROUTES.ORDER,
  },
}
