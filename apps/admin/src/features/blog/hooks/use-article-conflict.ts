import { useConflict } from '@/shared/conflict'
import { useLoadArticle } from '../queries'

export function useArticleConflict(id: string) {
  const { loadArticle } = useLoadArticle()

  return useConflict(() => loadArticle(id))
}
