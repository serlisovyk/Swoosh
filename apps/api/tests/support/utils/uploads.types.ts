import type { Upload } from '@/modules/platform/uploads'

export interface CreateUploadAnswer {
  data: { createUpload: Upload }
}
