import preview from '@ui/storybook/preview'
import { Pagination } from './pagination'

const meta = preview.meta({
  title: 'Pagination',
  component: Pagination,
  args: {
    currentPage: 1,
    totalPages: 231,
    getHref: (page) => `#page-${page}`,
  },
})

export const FirstPage = meta.story()

export const MiddlePage = meta.story({ args: { currentPage: 115 } })

export const LastPage = meta.story({ args: { currentPage: 231 } })

export const FewPages = meta.story({ args: { currentPage: 2, totalPages: 3 } })

export const BeyondLastPage = meta.story({
  args: { currentPage: 12, totalPages: 3 },
})

export const OnePage = meta.story({ args: { totalPages: 1 } })

export const Buttons = meta.story({
  render: () => (
    <Pagination currentPage={2} totalPages={231} onPageChange={() => {}} />
  ),
})
