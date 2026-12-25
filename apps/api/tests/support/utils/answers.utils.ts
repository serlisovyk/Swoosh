export function refusalWith(extensions: object): object {
  return { data: null, errors: [{ extensions }] }
}

export function refusal(code: string, fields?: object): object {
  return refusalWith(fields ? { code, fields } : { code })
}
