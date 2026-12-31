import { jest } from '@jest/globals'
import type { SavedDownload } from '../types'

function readBlob(start: (reader: FileReader) => void) {
  return new Promise<FileReader['result']>((resolve) => {
    const reader = new FileReader()

    reader.addEventListener('load', () => resolve(reader.result))
    start(reader)
  })
}

async function toFile({ name, blob }: SavedDownload) {
  const buffer = await readBlob((reader) => reader.readAsArrayBuffer(blob))
  const text = await readBlob((reader) => reader.readAsText(blob))

  if (!(buffer instanceof ArrayBuffer)) throw new Error('The file is not read')

  return { name, bytes: [...new Uint8Array(buffer)], text }
}

export function stubDownloads() {
  const blobs = new Map<string, Blob>()
  const saved: SavedDownload[] = []
  const revokeUrl = jest.fn<(url: string) => void>()

  URL.createObjectURL = (blob) => {
    const url = `blob:${blobs.size + 1}`

    if (blob instanceof Blob) blobs.set(url, blob)

    return url
  }
  URL.revokeObjectURL = revokeUrl

  jest
    .spyOn(HTMLAnchorElement.prototype, 'click')
    .mockImplementation(function save(this: HTMLAnchorElement) {
      const blob = blobs.get(this.href)

      if (blob) saved.push({ name: this.download, blob })
    })

  const read = () => Promise.all(saved.map(toFile))

  return { read, revokeUrl }
}
