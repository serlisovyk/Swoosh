import { Button, Text } from 'react-email'
import { SHOP_NAME } from '@swoosh/shared'
import type { EmailChangeTemplateProps } from '../../email.types'
import { BUTTON_STYLE, LayoutTemplate } from '../layout'

export function EmailChangeTemplate({
  confirmationUrl,
}: EmailChangeTemplateProps) {
  return (
    <LayoutTemplate>
      <Text>
        Someone asked to use this address for their {SHOP_NAME} account.
      </Text>

      <Button href={confirmationUrl} style={BUTTON_STYLE}>
        Confirm new email
      </Button>

      <Text>The button works after you sign in to that account.</Text>
      <Text>The link is valid for 3 days and works once.</Text>
      <Text>If this was not you, do nothing: no account changes.</Text>
    </LayoutTemplate>
  )
}
