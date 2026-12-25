import { useState } from 'react'
import type { KeyboardEvent, MouseEvent } from 'react'
import { getTabIndexForKey } from '@ui/utils'
import type { TabItem } from '@ui/types'

export function useTabs(tabs: TabItem[]) {
  const [chosenId, setChosenId] = useState<string>()

  const isChosenShown = tabs.some((tab) => tab.id === chosenId)
  const selectedId = isChosenShown ? chosenId : tabs[0]?.id

  function handleClick(event: MouseEvent<HTMLButtonElement>, id: string) {
    setChosenId(id)

    event.currentTarget.focus()
    event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    const isShortcut = event.altKey || event.ctrlKey || event.metaKey
    const nextIndex = getTabIndexForKey(event.key, index, tabs.length)

    if (isShortcut || nextIndex === undefined) {
      return
    }

    event.preventDefault()

    const nextTab = event.currentTarget.parentElement?.children[nextIndex]

    if (nextTab instanceof HTMLElement) {
      nextTab.click()
    }
  }

  return { selectedId, handleClick, handleKeyDown }
}
