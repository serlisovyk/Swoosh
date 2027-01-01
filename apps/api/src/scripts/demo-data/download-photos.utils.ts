import { access, mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import {
  DOWNLOAD_TIMEOUT,
  DOWNLOADS_AT_ONCE,
  PHOTO_FOLDER,
  PHOTO_SOURCE,
} from './demo-data.constants'
import { PRODUCT_PHOTOS } from './data'

export function toPhotoPath(picture: string): string | undefined {
  const end = picture.lastIndexOf('-')
  const paths = PRODUCT_PHOTOS[picture.slice(0, end)]

  return paths?.[Number(picture.slice(end + 1)) - 1]
}

export function readDownloadedPhoto(picture: string) {
  const path = toPhotoPath(picture)

  if (!path) throw new Error(`The list has no photo for ${picture}`)

  return readFile(join(PHOTO_FOLDER, basename(path)))
}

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

    const content = await response.arrayBuffer()

    await writeFile(`${file}.part`, Buffer.from(content))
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
