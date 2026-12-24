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

export const CHANGE_CART_ITEM = `mutation ($input: CartItemQuantityInput!) {
  changeCartItem(input: $input) { ${CART_FIELDS} }
}`

export const REMOVE_CART_ITEM = `mutation ($input: CartItemInput!) {
  removeCartItem(input: $input) { ${CART_FIELDS} }
}`

export const CLEAR_CART = `mutation { clearCart { ${CART_FIELDS} } }`
