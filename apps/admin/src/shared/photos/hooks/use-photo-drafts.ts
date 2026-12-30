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

  return {
    drafts,
    update,
    append: (added: DraftPhoto[]) =>
      setDrafts((current) => [...current, ...added]),
    remove: (key: string) =>
      setDrafts((current) => current.filter((draft) => draft.key !== key)),
    move: (key: string, index: number) =>
      setDrafts((current) => movePhoto(current, key, index)),
    checkAll: () =>
      setDrafts((current) =>
        current.map((draft) => ({ ...draft, isChecked: true })),
      ),
    follow: (previous: SavedPhoto[], next: SavedPhoto[]) =>
      setDrafts((current) => followSaved(current, previous, next)),
    reset: (next: SavedPhoto[]) => setDrafts(next.map(toDraft)),
    expire: () => setDrafts((current) => expirePhotos(current, saved)),
  }
}
