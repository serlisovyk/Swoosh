import { BlogScreen } from '@/features/blog'
import type { RoutePageProps } from '@/shared/types'

export default function BlogPage({ searchParams }: RoutePageProps<'BLOG'>) {
  return <BlogScreen searchParams={searchParams} />
}
