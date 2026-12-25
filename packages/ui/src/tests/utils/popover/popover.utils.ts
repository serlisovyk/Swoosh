function showPopover(): void {}

export function installPopoverStubs(): void {
  HTMLElement.prototype.showPopover = showPopover
}
