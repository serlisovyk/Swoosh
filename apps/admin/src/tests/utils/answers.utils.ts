export function createRefusal(code: string, fields?: Record<string, string>) {
  return { errors: [{ message: 'Refused', extensions: { code, fields } }] }
}

export function createCountAnswer(count: number) {
  return { data: { unreadNotificationCount: count } }
}

export function createUserAnswer(
  role: string,
  name: string | null = 'Jane Doe',
) {
  const me = {
    __typename: 'User',
    id: 'user-1',
    name,
    email: 'jane@example.com',
    role,
  }

  return { data: { me } }
}
