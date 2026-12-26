import { useId, useRef, type FocusEvent } from 'react'

export function usePopover() {
  const panelId = useId()
  const panelRef = useRef<HTMLDivElement>(null)

  const close = () => panelRef.current?.togglePopover(false)

  function closeOnLeave({ currentTarget, relatedTarget }: FocusEvent) {
    if (relatedTarget && !currentTarget.contains(relatedTarget)) close()
  }

  return { panelId, panelRef, close, closeOnLeave }
}
