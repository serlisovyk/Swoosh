import { useParams } from 'react-router'
import { OrderView } from '@/features/orders'

export function OrderPage() {
  const { id = '' } = useParams()

  return <OrderView key={id} id={id} />
}
