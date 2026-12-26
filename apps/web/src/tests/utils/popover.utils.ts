export function installPopoverStubs(): void {
  HTMLElement.prototype.showPopover = () => {}
  HTMLElement.prototype.hidePopover = () => {}
  HTMLElement.prototype.togglePopover = () => false
  HTMLElement.prototype.scrollIntoView = () => {}
}
