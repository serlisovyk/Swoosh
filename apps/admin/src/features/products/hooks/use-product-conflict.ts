import { useConflict } from '@/shared/conflict'
import { useLoadProduct } from '../queries'

export function useProductConflict(id: string) {
  const { loadProduct } = useLoadProduct()

  return useConflict(() => loadProduct(id))
}
