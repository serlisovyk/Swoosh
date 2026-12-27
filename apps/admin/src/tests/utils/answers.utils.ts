export function createRefusal(code: string) {
  return { errors: [{ message: 'Refused', extensions: { code } }] }
}

export function createUserAnswer(role: string) {
  const me = {
    __typename: 'User',
    id: 'user-1',
    name: 'Jane Doe',
    email: 'jane@example.com',
    role,
  }

  return { data: { me } }
}
