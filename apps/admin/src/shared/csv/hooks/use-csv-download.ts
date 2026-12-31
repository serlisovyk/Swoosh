import { useState } from 'react'
import { toast } from '@swoosh/ui'
import {
  readCsvSeparator,
  readDownloadFailure,
  saveCsvFile,
  toCsvFileName,
} from '../utils'
import type { CsvLoader } from '../types'

export function useCsvDownload(name: string, loadCsv: CsvLoader) {
  const [isPreparing, setIsPreparing] = useState(false)

  async function download() {
    setIsPreparing(true)

    try {
      const csv = await loadCsv(readCsvSeparator())
      const fileName = toCsvFileName(name, new Date())

      if (csv !== undefined) saveCsvFile(csv, fileName)
    } catch (error) {
      const message = readDownloadFailure(error)

      if (message) toast.error(message)
    }

    setIsPreparing(false)
  }

  return { isPreparing, download }
}
