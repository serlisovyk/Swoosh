import { readFile } from 'node:fs/promises'
import type { Page } from '@playwright/test'

export async function downloadCsv(page: Page) {
  const saving = page.waitForEvent('download')

  await page.getByRole('button', { name: 'Download CSV' }).click()

  const download = await saving

  const path = await download.path()
  const text = await readFile(path, 'utf8')
  const [, ...rows] = text.trimEnd().split('\r\n')

  return { name: download.suggestedFilename(), text, rows }
}
