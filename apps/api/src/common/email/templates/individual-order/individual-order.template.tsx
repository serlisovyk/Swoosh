import { Text } from 'react-email'
import type { IndividualOrderDetails } from '../../email.types'
import { LayoutTemplate, MESSAGE_STYLE } from '../layout'

export function IndividualOrderTemplate({
  name,
  phone,
  email,
  message,
}: IndividualOrderDetails) {
  return (
    <LayoutTemplate>
      <Text>New request for an individual order.</Text>

      <Text>Name: {name}</Text>
      <Text>Phone: {phone}</Text>
      <Text>Email: {email}</Text>

      {message && (
        <>
          <Text>Message:</Text>
          <pre style={MESSAGE_STYLE}>{message}</pre>
        </>
      )}
    </LayoutTemplate>
  )
}
