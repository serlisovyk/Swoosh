import { BlogScreen, getBlogMetadata } from '@/features/blog'
import type { RoutePageProps } from '@/shared/types'

export function generateMetadata({ searchParams }: RoutePageProps<'BLOG'>) {
  return getBlogMetadata(searchParams)
}

export default function BlogPage({ searchParams }: RoutePageProps<'BLOG'>) {
  return <BlogScreen searchParams={searchParams} />
}
