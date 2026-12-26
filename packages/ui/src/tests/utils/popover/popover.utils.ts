function dispatchToggle(popover: HTMLElement, newState: string): void {
  popover.dataset.popoverState = newState
  popover.dispatchEvent(Object.assign(new Event('toggle'), { newState }))
}

function showPopover(this: HTMLElement): void {
  if (this.dataset.popoverState === 'open') return

  dispatchToggle(this, 'open')
}

function hidePopover(this: HTMLElement): void {
  if (this.dataset.popoverState !== 'open') return

  dispatchToggle(this, 'closed')
}

function togglePopoverOfInvoker({ target }: Event): void {
  if (!(target instanceof Element)) return

  const invoker = target.closest('[popovertarget]')
  const popoverId = invoker?.getAttribute('popovertarget')
  const popover = popoverId ? document.getElementById(popoverId) : null

  if (!popover) return

  if (popover.dataset.popoverState === 'open') {
    popover.hidePopover()

    return
  }

  popover.showPopover()
}

export function installPopoverStubs(): void {
  HTMLElement.prototype.showPopover = showPopover
  HTMLElement.prototype.hidePopover = hidePopover

  document.addEventListener('click', togglePopoverOfInvoker)
}
