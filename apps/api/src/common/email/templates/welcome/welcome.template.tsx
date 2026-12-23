import { Button, Text } from 'react-email'
import { SHOP_NAME } from '@swoosh/shared'
import type { WelcomeTemplateProps } from '../../email.types'
import { BUTTON_STYLE, LayoutTemplate } from '../layout'

export function WelcomeTemplate({ name, shopUrl }: WelcomeTemplateProps) {
  const greeting = name ? `Здравствуйте, ${name}!` : 'Здравствуйте!'

  return (
    <LayoutTemplate>
      <Text>{greeting}</Text>
      <Text>
        Спасибо за регистрацию. Рады видеть вас среди покупателей {SHOP_NAME}.
      </Text>
      <Button href={shopUrl} style={BUTTON_STYLE}>
        Перейти в магазин
      </Button>
    </LayoutTemplate>
  )
}
