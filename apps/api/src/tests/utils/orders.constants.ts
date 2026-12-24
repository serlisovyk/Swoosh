export const ORDER_FIELDS = `
  id number createdAt status paymentMethod deliveryMethod
  shop { name address }
  items { name slug color size price oldPrice quantity sum }
  subtotal discount promoCode promoDiscount deliveryPrice total
`

export const CREATE_ORDER = `mutation ($input: OrderInput!) {
  createOrder(input: $input) { ${ORDER_FIELDS} }
}`

export const REDUCED_PRICE = 9000
export const REDUCED_OLD_PRICE = 12_000
export const FULL_PRICE = 10_001

export const PICKUP_ORDER = {
  firstName: 'Иван',
  lastName: 'Петров',
  email: 'ivan@example.com',
  phone: '12025550123',
  deliveryMethod: 'PICKUP',
  shopId: 'central',
  paymentMethod: 'CASH',
}

export const ADDRESS = {
  region: 'Киевская',
  city: 'Киев',
  street: 'Крещатик',
  postalCode: '01001',
  house: '1, кв. 2',
}

export const COURIER_ORDER = {
  firstName: 'Иван',
  lastName: 'Петров',
  email: 'ivan@example.com',
  phone: '12025550123',
  deliveryMethod: 'COURIER',
  address: ADDRESS,
  paymentMethod: 'ONLINE',
}
