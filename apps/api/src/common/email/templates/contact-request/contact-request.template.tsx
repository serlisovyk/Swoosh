import { Text } from 'react-email'
import type { ContactRequestDetails } from '../../email.types'
import { LayoutTemplate } from '../layout'
import { MESSAGE_STYLE } from './contact-request.styles'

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
