import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { stubDownloads } from '@/tests/utils'
import { saveCsvFile } from './save-csv-file.utils'

describe('saveCsvFile', () => {
  afterEach(() => void jest.restoreAllMocks())

  test('saves the text under the name, with its one mark of UTF-8', async () => {
    const downloads = stubDownloads()

    saveCsvFile('\uFEFFNumber\r\n10214\r\n', 'orders.csv')

    const [file] = await downloads.read()

    expect(file?.name).toBe('orders.csv')
    expect(file?.bytes.slice(0, 4)).toEqual([0xef, 0xbb, 0xbf, 0x4e])
    expect(file?.text).toBe('Number\r\n10214\r\n')
  })

  test('frees the address of the file', () => {
    const downloads = stubDownloads()

    saveCsvFile('Number\r\n', 'orders.csv')

    expect(downloads.revokeUrl).toHaveBeenCalledWith('blob:1')
  })
})
