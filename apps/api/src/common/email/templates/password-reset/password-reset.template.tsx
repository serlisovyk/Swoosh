import { Button, Text } from 'react-email'
import { SHOP_NAME } from '@swoosh/shared'
import type { PasswordResetTemplateProps } from '../../email.types'
import { BUTTON_STYLE, LayoutTemplate } from '../layout'

export function PasswordResetTemplate({
  resetUrl,
}: PasswordResetTemplateProps) {
  return (
    <LayoutTemplate>
      <Text>Для вашего аккаунта в {SHOP_NAME} запросили новый пароль.</Text>
      <Button href={resetUrl} style={BUTTON_STYLE}>
        Задать новый пароль
      </Button>
      <Text>
        Ссылка действует 1 час с момента запроса и срабатывает один раз.
      </Text>
      <Text>
        Если это были не вы, ничего не делайте: пароль останется прежним.
      </Text>
    </LayoutTemplate>
  )
}
