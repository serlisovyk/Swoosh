import type { PaginationControlProps } from '@ui/types'

export function PaginationControl({
  page,
  target,
  children,
  ...controlProps
}: PaginationControlProps) {
  if (target.onPageChange) {
    return (
      <button
        {...controlProps}
        type="button"
        onClick={() => target.onPageChange(page)}
      >
        {children}
      </button>
    )
  }

  const { getHref, as: Link = 'a' } = target

  return (
    <Link {...controlProps} href={getHref(page)}>
      {children}
    </Link>
  )
}
