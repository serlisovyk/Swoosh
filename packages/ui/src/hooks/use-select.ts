import { useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent, ToggleEvent } from 'react'
import {
  findOptionIndex,
  getActiveIndexForKey,
  getOpeningIndex,
  scrollListTo,
  toggleValue,
} from '@ui/utils'
import { SELECT_SEARCH_PAUSE } from '@ui/constants'
import type { SelectProps } from '@ui/types'
import { useOpen } from './use-open'

export function useSelect(props: SelectProps) {
  const { options, value, defaultValue } = props

  const [ownValue, setOwnValue] = useState(defaultValue)
  const [activeIndex, setActiveIndex] = useState(0)

  const { isOpen, open, close } = useOpen()

  const listRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef({ text: '', time: 0 })

  const values = [value ?? ownValue ?? []].flat()
  const chosen = options.filter((option) => values.includes(option.value))
  const chosenIndex = options.findIndex((option) =>
    values.includes(option.value),
  )

  function scrollToOption(index: number) {
    const list = listRef.current
    const option = list?.children[index]

    if (list && option instanceof HTMLElement) scrollListTo(list, option)
  }

  function show(index: number) {
    setActiveIndex(index)
    open()
    listRef.current?.showPopover()
  }

  function hide() {
    close()
    listRef.current?.hidePopover()
  }

  function move(index: number) {
    setActiveIndex(index)
    scrollToOption(index)
  }

  function choose(index: number) {
    const option = options[index]

    if (!option) return

    if (props.isMultiple) {
      const allValues = options.map((candidate) => candidate.value)
      const nextValues = toggleValue(allValues, values, option.value)

      setOwnValue(nextValues)
      props.onValueChange?.(nextValues)

      return
    }

    if (!values.includes(option.value)) {
      setOwnValue(option.value)
      props.onValueChange?.(option.value)
    }

    hide()
  }

  function search(text: string) {
    const names = options.map((option) => option.label)
    const foundIndex = findOptionIndex(
      names,
      text,
      isOpen ? activeIndex : chosenIndex,
    )

    if (!isOpen) {
      show(foundIndex ?? Math.max(chosenIndex, 0))

      return
    }

    if (foundIndex !== undefined) move(foundIndex)
  }

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    setActiveIndex(Math.max(chosenIndex, 0))
    event.currentTarget.focus()
  }

  function handleToggle(event: ToggleEvent<HTMLDivElement>) {
    if (event.newState !== 'open') {
      close()

      return
    }

    open()
    scrollToOption(activeIndex)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const { key, altKey, ctrlKey, metaKey, timeStamp } = event
    const isArrow = key === 'ArrowUp' || key === 'ArrowDown'

    if (ctrlKey || metaKey || (altKey && !isArrow)) return

    const isSearching = timeStamp - searchRef.current.time < SELECT_SEARCH_PAUSE
    const isTyped = key.length === 1 && (key !== ' ' || isSearching)

    if (isTyped) {
      const text = isSearching ? searchRef.current.text + key : key

      searchRef.current = { text, time: timeStamp }

      event.preventDefault()
      search(text)

      return
    }

    if (!isOpen) {
      const index = getOpeningIndex(key, chosenIndex, options.length)

      if (index === undefined) return

      event.preventDefault()
      show(index)

      return
    }

    const isLeaving = key === 'Tab' || (altKey && key === 'ArrowUp')

    if (isLeaving) {
      if (key !== 'Tab') event.preventDefault()
      if (!props.isMultiple) choose(activeIndex)
      hide()

      return
    }

    if (key === 'Escape' || key === 'Enter' || key === ' ') {
      event.preventDefault()

      if (key === 'Escape') {
        hide()
      } else {
        choose(activeIndex)
      }

      return
    }

    const nextIndex = getActiveIndexForKey(key, activeIndex, options.length)

    if (nextIndex === undefined) return

    event.preventDefault()
    move(nextIndex)
  }

  return {
    listRef,
    isOpen,
    activeIndex,
    values,
    chosen,
    choose,
    handleClick,
    handleToggle,
    handleKeyDown,
  }
}
