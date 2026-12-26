export async function putFile(url: string, file: File) {
  try {
    const response = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': file.type },
      body: file,
    })

    return response.ok
  } catch {
    return false
  }
}
