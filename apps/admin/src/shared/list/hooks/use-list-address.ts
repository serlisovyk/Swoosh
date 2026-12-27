import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { PAGE_NUMBER_MAX, readPageNumber } from '@swoosh/shared'
import { toListQuery } from '../utils'
import { PAGE_PARAMETER } from '../constants'
import type { ChangeOptions, ListChanges } from '../types'

export function useListAddress() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const page = readPageNumber(searchParams.get(PAGE_PARAMETER), PAGE_NUMBER_MAX)

  function getHref(changes: ListChanges) {
    const query = toListQuery(searchParams, changes)

    if (!query) return pathname

    return `${pathname}?${query}`
  }

  function getPageHref(pageNumber: number) {
    const value = pageNumber > 1 ? String(pageNumber) : ''

    return getHref({ [PAGE_PARAMETER]: value })
  }

  function change(
    changes: ListChanges,
    { isReplacing = false }: ChangeOptions = {},
  ) {
    void navigate(getHref(changes), {
      replace: isReplacing,
      preventScrollReset: true,
    })
  }

  return { searchParams, page, getHref, getPageHref, change }
}
