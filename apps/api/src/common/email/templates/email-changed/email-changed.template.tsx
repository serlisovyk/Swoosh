import { Link, Text } from 'react-email'
import { SHOP_NAME } from '@swoosh/shared'
import type { EmailChangedTemplateProps } from '../../email.types'
import { LayoutTemplate } from '../layout'

export function EmailChangedTemplate({ shopUrl }: EmailChangedTemplateProps) {
  return (
    <LayoutTemplate>
      <Text>The email of your {SHOP_NAME} account was changed.</Text>
      <Text>You now sign in with the new address, not with this one.</Text>
      <Text>
        If this was not you, write to us at once through the contact form of the
        store.
      </Text>

      <Link href={shopUrl}>Go to the store</Link>
    </LayoutTemplate>
  )
}
