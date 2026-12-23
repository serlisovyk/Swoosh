import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { EmailJobData } from './email.input'
import { EMAIL_OUTBOX_DIRECTORY } from './email.constants'

export async function writeToOutbox(
  { html, text }: EmailJobData,
  jobId: string,
): Promise<string> {
  const path = resolve(EMAIL_OUTBOX_DIRECTORY, `${jobId}.html`)
  const textPath = resolve(EMAIL_OUTBOX_DIRECTORY, `${jobId}.txt`)

  await mkdir(EMAIL_OUTBOX_DIRECTORY, { recursive: true })

  await writeFile(path, html)
  await writeFile(textPath, text)

  return path
}
