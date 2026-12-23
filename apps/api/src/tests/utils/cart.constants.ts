export const CART_FIELDS = `
  items {
    sizeId name slug color size price oldPrice
    quantity maxQuantity state sum
    photo { alt }
  }
  subtotal discount total
`

export const CART = `{ cart { ${CART_FIELDS} } }`

export const ADD_TO_CART = `mutation ($input: CartItemQuantityInput!) {
  addToCart(input: $input) { ${CART_FIELDS} }
}`

export const EMPTY_CART = { items: [], subtotal: 0, discount: 0, total: 0 }
