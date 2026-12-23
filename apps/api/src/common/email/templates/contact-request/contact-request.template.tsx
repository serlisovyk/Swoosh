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
      <Text>Новое обращение из формы контактов.</Text>
      <Text>Имя: {name}</Text>
      <Text>Почта: {email}</Text>
      <Text>Сообщение:</Text>
      <pre style={MESSAGE_STYLE}>{message}</pre>
    </LayoutTemplate>
  )
}
