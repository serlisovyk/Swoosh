export async function putFile(
  url: string,
  body: Uint8Array<ArrayBuffer>,
  contentType: string,
): Promise<number> {
  const headers = { 'content-type': contentType }

  const response = await fetch(url, { method: 'PUT', headers, body })

  return response.status
}
