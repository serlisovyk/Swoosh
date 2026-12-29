import { SHOP_AUTHOR } from '../../constants'
import type { ShownAuthor } from '../../types'

export function toAuthorName(author: ShownAuthor | null): string {
  return author?.name ?? SHOP_AUTHOR
}
