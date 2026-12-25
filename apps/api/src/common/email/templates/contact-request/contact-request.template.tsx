import { Text } from 'react-email'
import type { ContactRequestDetails } from '../../email.types'
import { LayoutTemplate, MESSAGE_STYLE } from '../layout'

export function ContactRequestTemplate({
  name,
  email,
  message,
}: ContactRequestDetails) {
  return (
    <LayoutTemplate>
      <Text>New request from the contact form.</Text>

      <Text>Name: {name}</Text>
      <Text>Email: {email}</Text>

      <Text>Message:</Text>
      <pre style={MESSAGE_STYLE}>{message}</pre>
    </LayoutTemplate>
  )
}
