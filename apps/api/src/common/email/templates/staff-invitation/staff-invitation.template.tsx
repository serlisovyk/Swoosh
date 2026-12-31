import { Button, Text } from 'react-email'
import { SHOP_NAME } from '@swoosh/shared'
import { STAFF_ROLE_WORDS } from '../../email.constants'
import type { StaffInvitationTemplateProps } from '../../email.types'
import { BUTTON_STYLE, LayoutTemplate } from '../layout'

export function StaffInvitationTemplate({
  invitationUrl,
  role,
}: StaffInvitationTemplateProps) {
  return (
    <LayoutTemplate>
      <Text>
        You are invited to work at {SHOP_NAME} as {STAFF_ROLE_WORDS[role]}.
      </Text>

      <Button href={invitationUrl} style={BUTTON_STYLE}>
        Set a password
      </Button>

      <Text>The link is valid for 3 days and works once.</Text>
      <Text>If you did not expect it, do nothing.</Text>
    </LayoutTemplate>
  )
}
