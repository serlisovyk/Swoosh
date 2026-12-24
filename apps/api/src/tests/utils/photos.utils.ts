import type { INestApplication } from '@nestjs/common'
import { IMAGE_WIDTHS } from '@/common/images'
import { StorageService } from '@/common/storage'
import { toPhotoKey } from '@/modules/platform/photos/photos.utils'
import { UploadsService } from '@/modules/platform/uploads'
import { IMAGE_TYPE } from '@/modules/platform/uploads/uploads.constants'
import { createCameraPicture } from './image.utils'
import { putFile } from './storage.utils'

export async function uploadPhoto(
  app: INestApplication,
  bytes?: Buffer,
): Promise<string> {
  const uploads = app.get(UploadsService)
  const picture = bytes ?? (await createCameraPicture(800, 400))
  const contentType = bytes ? IMAGE_TYPE.PNG : IMAGE_TYPE.JPEG

  const { id, url } = await uploads.createUpload({
    contentType,
    size: picture.length,
  })

  await putFile(url, Uint8Array.from(picture), contentType)
  await uploads.finishUpload(id)

  return id
}

export async function countSizeObjects(
  app: INestApplication,
  photoId: string,
  isPrivate = false,
): Promise<number> {
  const storage = app.get(StorageService)

  const objects = await Promise.all(
    IMAGE_WIDTHS.map((width) =>
      storage.readStart(toPhotoKey(photoId, width), 1, isPrivate),
    ),
  )

  return objects.filter(Boolean).length
}
