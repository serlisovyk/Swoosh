import { SHEET_PHOTO_ID } from '../../constants'

export async function printSheet() {
  const photo = document.getElementById(SHEET_PHOTO_ID)

  if (photo instanceof HTMLImageElement) await photo.decode().catch(() => {})

  window.print()
}
