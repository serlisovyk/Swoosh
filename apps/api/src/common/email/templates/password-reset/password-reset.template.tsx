import { Button, Text } from 'react-email'
import { SHOP_NAME } from '@swoosh/shared'
import type { PasswordResetTemplateProps } from '../../email.types'
import { BUTTON_STYLE, LayoutTemplate } from '../layout'

export function PasswordResetTemplate({
  resetUrl,
}: PasswordResetTemplateProps) {
  return (
    <LayoutTemplate>
      <Text>
        Someone asked for a new password for your {SHOP_NAME} account.
      </Text>

      <Button href={resetUrl} style={BUTTON_STYLE}>
        Set a new password
      </Button>

      <Text>
        The link is valid for 1 hour after the request and works once.
      </Text>
      <Text>
        If this was not you, do nothing: your password stays the same.
      </Text>
    </LayoutTemplate>
  )
}
