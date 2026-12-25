import type { SliderLayout } from '@ui/tests/types'

const observers = new Set<() => void>()
let layout: SliderLayout = { listWidth: 0, slideWidth: 0 }

class ResizeObserverStub implements ResizeObserver {
  private readonly notify: () => void

  constructor(callback: ResizeObserverCallback) {
    this.notify = () => callback([], this)
  }

  observe(): void {
    observers.add(this.notify)
    this.notify()
  }

  unobserve(): void {
    observers.delete(this.notify)
  }

  disconnect(): void {
    observers.delete(this.notify)
  }
}

export function layOutSliders(next: SliderLayout): void {
  layout = next
  observers.forEach((notify) => notify())
}

export function installSliderStubs(): void {
  globalThis.ResizeObserver = ResizeObserverStub

  Object.defineProperties(Element.prototype, {
    clientWidth: { configurable: true, get: () => layout.listWidth },
    scrollWidth: {
      configurable: true,
      get(this: Element) {
        return this.children.length * layout.slideWidth
      },
    },
    getBoundingClientRect: {
      configurable: true,
      value(this: Element) {
        const siblings = [...(this.parentElement?.children ?? [])]

        return { left: siblings.indexOf(this) * layout.slideWidth }
      },
    },
    scrollTo: {
      configurable: true,
      value(this: Element, { left = 0 }: ScrollToOptions) {
        this.scrollLeft = left
        this.dispatchEvent(new Event('scroll'))
      },
    },
  })
}
