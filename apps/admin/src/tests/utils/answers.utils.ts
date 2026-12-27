export function createRefusal(code: string) {
  return { errors: [{ message: 'Refused', extensions: { code } }] }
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
