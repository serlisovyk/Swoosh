'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import type { RouteFocusProps } from '../../types'

export function RouteFocus({ targetId }: RouteFocusProps) {
  const pathname = usePathname()

  const openedPath = useRef(pathname)

  useEffect(() => {
    if (openedPath.current === pathname) return

    openedPath.current = pathname

    const { activeElement, body } = document

    const isFocusKept =
      activeElement !== body && activeElement?.checkVisibility()

    if (isFocusKept) return

    const target = document.getElementById(targetId)

    target?.focus({ preventScroll: true })
  }, [pathname, targetId])

  return null
}
