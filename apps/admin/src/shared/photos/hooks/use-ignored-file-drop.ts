import { useEffect } from 'react'
import { ignoreFileDrop } from '../utils'

export function useIgnoredFileDrop() {
  useEffect(() => {
    window.addEventListener('dragover', ignoreFileDrop)
    window.addEventListener('drop', ignoreFileDrop)

    return () => {
      window.removeEventListener('dragover', ignoreFileDrop)
      window.removeEventListener('drop', ignoreFileDrop)
    }
  }, [])
}
