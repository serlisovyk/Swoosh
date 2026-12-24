import { Button, Link, Text } from 'react-email'
import { SHOP_NAME } from '@swoosh/shared'
import type { WelcomeTemplateProps } from '../../email.types'
import { BUTTON_STYLE, LayoutTemplate } from '../layout'

export function WelcomeTemplate({
  name,
  shopUrl,
  confirmationUrl,
}: WelcomeTemplateProps) {
  const greeting = name ? `Здравствуйте, ${name}!` : 'Здравствуйте!'

  return (
    <LayoutTemplate>
      <Text>{greeting}</Text>
      <Text>
        Спасибо за регистрацию. Рады видеть вас среди покупателей {SHOP_NAME}.
      </Text>
      <Button href={confirmationUrl} style={BUTTON_STYLE}>
        Подтвердить почту
      </Button>
      <Text>Кнопка сработает после входа в аккаунт.</Text>
      <Text>Ссылка действует 3 дня и срабатывает один раз.</Text>
      <Text>Если вы не регистрировались, не нажимайте на кнопку.</Text>
      <Link href={shopUrl}>Перейти в магазин</Link>
    </LayoutTemplate>
  )
}
