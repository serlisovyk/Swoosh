import { SLIDER_ROUNDING } from '@ui/constants'

export function getSliderStops(
  slideStarts: number[],
  scrollRange: number,
): number[] {
  const stops = [0]

  for (const slideStart of slideStarts) {
    const stop = Math.min(slideStart, scrollRange)
    const previousStop = stops.at(-1) ?? 0

    if (stop - previousStop > SLIDER_ROUNDING) {
      stops.push(stop)
    }
  }

  return stops
}

export function getSliderPosition(stops: number[], scrollLeft: number): number {
  const distances = stops.map((stop) => Math.abs(stop - scrollLeft))

  return distances.indexOf(Math.min(...distances))
}

export function readSliderStops(list: Element): number[] {
  const lefts = Array.from(
    list.children,
    (slide) => slide.getBoundingClientRect().left,
  )
  const firstLeft = lefts[0] ?? 0

  const slideStarts = lefts.map((left) => left - firstLeft)

  return getSliderStops(slideStarts, list.scrollWidth - list.clientWidth)
}
