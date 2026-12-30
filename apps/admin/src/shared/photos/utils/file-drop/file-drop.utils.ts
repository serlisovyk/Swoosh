export function hasFiles(dataTransfer: DataTransfer | null) {
  return Boolean(dataTransfer?.types.includes('Files'))
}

export function ignoreFileDrop(event: DragEvent) {
  if (hasFiles(event.dataTransfer)) event.preventDefault()
}
