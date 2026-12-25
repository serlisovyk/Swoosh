import { access, mkdir, rename, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import {
  DOWNLOAD_TIMEOUT,
  DOWNLOADS_AT_ONCE,
  PHOTO_SOURCE,
} from './demo-data.constants'

async function downloadPhoto(path: string, folder: string): Promise<void> {
  const file = join(folder, basename(path))
  const isThere = await access(file).then(
    () => true,
    () => false,
  )

  if (isThere) return

  try {
    const response = await fetch(`${PHOTO_SOURCE}/${path}`, {
      signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT),
    })

    if (!response.ok) throw new Error(`HTTP ${response.status}`)

    await writeFile(`${file}.part`, Buffer.from(await response.arrayBuffer()))
    await rename(`${file}.part`, file)
  } catch (error) {
    throw new Error(
      `Could not download ${PHOTO_SOURCE}/${path}. Run the command again to go on.`,
      { cause: error },
    )
  }
}

export async function downloadPhotos(
  paths: string[],
  folder: string,
): Promise<void> {
  if (!paths.length) return

  await mkdir(folder, { recursive: true })
  await Promise.all(
    paths
      .slice(0, DOWNLOADS_AT_ONCE)
      .map((path) => downloadPhoto(path, folder)),
  )
  await downloadPhotos(paths.slice(DOWNLOADS_AT_ONCE), folder)
}
