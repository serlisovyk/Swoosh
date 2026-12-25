import { Button, Link, Text } from 'react-email'
import { PAYMENT_WAIT_HOURS, SHOP_NAME } from '@swoosh/shared'
import type { OrderStatusTemplateProps } from '../../email.types'
import { BUTTON_STYLE, LayoutTemplate } from '../layout'

export function OrderStatusTemplate({
  number,
  status,
  isPaymentOverdue,
  orderUrl,
  shopUrl,
}: OrderStatusTemplateProps) {
  return (
    <LayoutTemplate>
      <Text>
        Your order #{number} is now {status}.
      </Text>
      {isPaymentOverdue && (
        <Text>
          We did not receive the payment within {PAYMENT_WAIT_HOURS} hours.
        </Text>
      )}

      <Button href={orderUrl} style={BUTTON_STYLE}>
        View order
      </Button>
      <Text>
        <Link href={shopUrl}>Go to {SHOP_NAME}</Link>
      </Text>
    </LayoutTemplate>
  )
}
