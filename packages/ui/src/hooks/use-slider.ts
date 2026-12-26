import { useEffect, useRef, useState } from 'react'
import { getSliderPosition, readSliderStops } from '@ui/utils'
import type { StepDirection } from '@ui/types'

export function useSlider(slideCount: number) {
  const listRef = useRef<HTMLUListElement>(null)
  const [stopCount, setStopCount] = useState(0)
  const [position, setPosition] = useState(0)

  function measure() {
    const list = listRef.current

    if (!list) return

    const stops = readSliderStops(list)

    setStopCount(stops.length)
    setPosition(getSliderPosition(stops, list.scrollLeft))
  }

  useEffect(() => {
    const list = listRef.current

    if (!list) return

    const observer = new ResizeObserver(measure)

    for (const element of [list, ...list.children]) {
      observer.observe(element)
    }

    return () => observer.disconnect()
  }, [slideCount])

  function goTo(stop: number) {
    const list = listRef.current

    if (!list) return

    const left = readSliderStops(list)[stop]

    if (left === undefined) return

    list.scrollTo({ left })
  }

  function step(direction: StepDirection) {
    const list = listRef.current

    if (!list) return

    const stops = readSliderStops(list)

    goTo(getSliderPosition(stops, list.scrollLeft) + direction)
  }

  return { listRef, stopCount, position, measure, step, goTo }
}
