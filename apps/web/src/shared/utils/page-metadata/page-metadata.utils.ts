import type { Metadata } from 'next'
import { SHOP_NAME } from '@swoosh/shared'
import { DEFAULT_LINK_IMAGE } from '../../constants'
import type { PageMetadataInput } from '../../types'

export function createPageMetadata({
  title,
  description,
  path,
  image = DEFAULT_LINK_IMAGE,
  linkDescription = description,
}: PageMetadataInput): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      siteName: SHOP_NAME,
      type: 'website',
      url: path,
      description: linkDescription,
      images: [image],
    },
  }
}
