import { Button, Link, Text } from 'react-email'
import { SHOP_NAME } from '@swoosh/shared'
import type { WelcomeTemplateProps } from '../../email.types'
import { BUTTON_STYLE, LayoutTemplate } from '../layout'

export function WelcomeTemplate({
  name,
  shopUrl,
  confirmationUrl,
}: WelcomeTemplateProps) {
  const greeting = name ? `Hello, ${name}!` : 'Hello!'

  return (
    <LayoutTemplate>
      <Text>{greeting}</Text>
      <Text>
        Thank you for signing up. We are glad to have you at {SHOP_NAME}.
      </Text>

      <Button href={confirmationUrl} style={BUTTON_STYLE}>
        Confirm email
      </Button>

      <Text>The button works after you sign in.</Text>
      <Text>The link is valid for 3 days and works once.</Text>
      <Text>If you did not sign up, do not click the button.</Text>

      <Link href={shopUrl}>Go to the store</Link>
    </LayoutTemplate>
  )
}
