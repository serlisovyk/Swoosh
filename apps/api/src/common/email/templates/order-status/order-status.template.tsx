import { Button, Link, Text } from 'react-email'
import { SHOP_NAME } from '@swoosh/shared'
import type { OrderStatusTemplateProps } from '../../email.types'
import { BUTTON_STYLE, LayoutTemplate } from '../layout'

export function OrderStatusTemplate({
  number,
  status,
  orderUrl,
  shopUrl,
}: OrderStatusTemplateProps) {
  return (
    <LayoutTemplate>
      <Text>
        Статус заказа № {number}: {status}.
      </Text>
      <Button href={orderUrl} style={BUTTON_STYLE}>
        Открыть заказ
      </Button>
      <Text>
        <Link href={shopUrl}>Перейти в {SHOP_NAME}</Link>
      </Text>
    </LayoutTemplate>
  )
}
