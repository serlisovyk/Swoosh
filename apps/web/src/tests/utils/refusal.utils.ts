export function createRefusal(code: string, fields?: Record<string, string>) {
  return {
    errors: [{ message: 'Refused', extensions: { code, fields } }],
  }
}
