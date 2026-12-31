import { CSV_FILE_TYPE } from '../../constants'

export function saveCsvFile(text: string, fileName: string) {
  const file = new Blob([text], { type: CSV_FILE_TYPE })
  const url = URL.createObjectURL(file)

  const link = document.createElement('a')

  link.href = url
  link.download = fileName
  link.click()

  URL.revokeObjectURL(url)
}
