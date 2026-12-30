export interface UnsavedHolder {
  confirmLeave: (path: string) => Promise<boolean>
}
