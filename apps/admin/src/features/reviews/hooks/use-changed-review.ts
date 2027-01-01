import { useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { useListAddress } from '@/shared/list'
import { PENDING_TAB } from '../constants'
import type { ReloadReviews } from '../types'

export function useChangedReview(reload: ReloadReviews) {
  const { search } = useLocation()
  const { change } = useListAddress()

  const [changedId, setChangedId] = useState<string>()

  const shownSearch = useRef(search)
  const isFocusAwaited = useRef(false)

  useLayoutEffect(() => {
    shownSearch.current = search
  }, [search])

  function focusChanged(card: HTMLElement | null) {
    if (!card || !isFocusAwaited.current) return

    isFocusAwaited.current = false
    card.focus()
  }

  async function showChanged(id: string) {
    const pressedAt = shownSearch.current

    const reviews = await reload()

    if (shownSearch.current !== pressedAt) return

    isFocusAwaited.current = true
    setChangedId(id)

    const isGone = reviews && !reviews.some((review) => review.id === id)

    if (isGone) change({ status: PENDING_TAB.value })
  }

  function forgetChanged(id: string) {
    setChangedId((current) => (current === id ? undefined : current))
  }

  return { changedId, focusChanged, showChanged, forgetChanged }
}
