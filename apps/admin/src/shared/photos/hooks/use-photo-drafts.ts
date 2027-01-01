import { useState } from 'react'
import { expirePhotos, followSaved, movePhoto, toDraft } from '../utils'
import type { DraftPhoto, SavedPhoto } from '../types'

export function usePhotoDrafts(saved: SavedPhoto[]) {
  const [drafts, setDrafts] = useState(() => saved.map(toDraft))

  function update(key: string, changes: Partial<DraftPhoto>) {
    setDrafts((current) =>
      current.map((draft) =>
        draft.key === key ? { ...draft, ...changes } : draft,
      ),
    )
  }

  function append(added: DraftPhoto[]) {
    setDrafts((current) => [...current, ...added])
  }

  function remove(key: string) {
    setDrafts((current) => current.filter((draft) => draft.key !== key))
  }

  function move(key: string, index: number) {
    setDrafts((current) => movePhoto(current, key, index))
  }

  function checkAll() {
    setDrafts((current) =>
      current.map((draft) => ({ ...draft, isChecked: true })),
    )
  }

  function follow(previous: SavedPhoto[], next: SavedPhoto[]) {
    setDrafts((current) => followSaved(current, previous, next))
  }

  function reset(next: SavedPhoto[]) {
    setDrafts(next.map(toDraft))
  }

  function expire() {
    setDrafts((current) => expirePhotos(current, saved))
  }

  return {
    drafts,
    update,
    append,
    remove,
    move,
    checkAll,
    follow,
    reset,
    expire,
  }
}
