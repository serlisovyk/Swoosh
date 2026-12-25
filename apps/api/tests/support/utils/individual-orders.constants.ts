export const ORDER = {
  name: 'Jane',
  phone: '12025550123',
  email: 'jane@example.com',
  message: 'Looking for Air Max 90, size 42',
}

export const CREATE = `mutation ($input: IndividualOrderInput!) {
  createIndividualOrder(input: $input)
}`
