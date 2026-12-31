import { API_FAILURE_CODE, FIELD_ERROR_CODE } from '@swoosh/shared'
import { toApiFailure } from '@/shared/apollo'
import { isFileGone } from '@/shared/photos'
import { SESSION_ENDED_UNSAVED_MESSAGE } from '@/shared/unsaved-work'
import type { RefusedText } from '../../types'
import { findTextPhotos } from '../text-photos'

export function toSavingRefusal(
  error: unknown,
  { text, isUnsaved }: RefusedText,
) {
  const failure = toApiFailure(error)

  if (failure.code === API_FAILURE_CODE.UNAUTHORIZED) {
    return { message: SESSION_ENDED_UNSAVED_MESSAGE }
  }

  const isPhotoGone =
    isFileGone(error) &&
    findTextPhotos(text).some(({ fileId }) => isUnsaved(fileId))

  if (isPhotoGone) {
    return {
      message: failure.message,
      fields: { text: FIELD_ERROR_CODE.EXPIRED },
    }
  }

  return { message: failure.message, fields: failure.fields }
}
