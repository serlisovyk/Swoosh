import type { Metadata } from 'next'

export interface LinkImage {
  url: string
  alt: string
  width?: number
  height?: number
}

export interface PageMetadataInput {
  title: NonNullable<Metadata['title']>
  description: string
  path: string
  image?: LinkImage | undefined
  linkDescription?: string
}

export interface LinkPhoto {
  alt: string
  sizes: LinkPhotoCopy[]
}

export interface LinkPhotoCopy {
  url: string
  width: number
}
