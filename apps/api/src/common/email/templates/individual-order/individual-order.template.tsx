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
      <Text>Новая заявка на индивидуальный заказ.</Text>
      <Text>Имя: {name}</Text>
      <Text>Телефон: {phone}</Text>
      <Text>Почта: {email}</Text>
      {message && (
        <>
          <Text>Сообщение:</Text>
          <pre style={MESSAGE_STYLE}>{message}</pre>
        </>
      )}
    </LayoutTemplate>
  )
}
