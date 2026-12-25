import { unstable_rethrow } from 'next/navigation'
import { connection } from 'next/server'

export async function readOrNothing<Data>(
  read: () => Promise<Data>,
): Promise<Data | undefined> {
  try {
    return await read()
  } catch (error) {
    unstable_rethrow(error)

    await connection()

    return
  }
}
