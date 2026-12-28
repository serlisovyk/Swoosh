import { Button, Link, Text } from 'react-email'
import { PAYMENT_WAIT_HOURS, SHOP_NAME } from '@swoosh/shared'
import type { OrderStatusTemplateProps } from '../../email.types'
import { BUTTON_STYLE, LayoutTemplate } from '../layout'
import { REASON_STYLE } from './order-status.styles'

export function OrderStatusTemplate({
  number,
  status,
  isPaymentOverdue,
  reason,
  shop,
  orderUrl,
  shopUrl,
}: OrderStatusTemplateProps) {
  return (
    <LayoutTemplate>
      <Text>
        Your order #{number} is now {status}.
      </Text>
      {shop && (
        <Text>
          Store: {shop.name}, {shop.address}
        </Text>
      )}
      {shop?.openingHours && <Text>{shop.openingHours}</Text>}
      {isPaymentOverdue && (
        <Text>
          We did not receive the payment within {PAYMENT_WAIT_HOURS} hours.
        </Text>
      )}
      {reason && <pre style={REASON_STYLE}>Reason: {reason}</pre>}

      <Button href={orderUrl} style={BUTTON_STYLE}>
        View order
      </Button>
      <Text>
        <Link href={shopUrl}>Go to {SHOP_NAME}</Link>
      </Text>
    </LayoutTemplate>
  )
}
