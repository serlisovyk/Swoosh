import { useState } from 'react'

export function useOpenRows(listQuery: string) {
  const [opened, setOpened] = useState({ listQuery, ids: new Set<string>() })

  if (opened.listQuery !== listQuery) {
    setOpened({ listQuery, ids: new Set() })
  }

  function toggle(id: string) {
    setOpened((current) => {
      const ids = new Set(current.ids)

      if (!ids.delete(id)) ids.add(id)

      return { listQuery, ids }
    })
  }

  return { openIds: opened.ids, toggle }
}
