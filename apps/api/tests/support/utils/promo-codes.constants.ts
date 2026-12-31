export const PROMO_CODE_FIELDS = `
  id code percent amount expiresAt minimumSum maxUses uses isActive
`

export const CREATE_PROMO_CODE = `mutation ($input: PromoCodeInput!) {
  createPromoCode(input: $input) { ${PROMO_CODE_FIELDS} }
}`

export const UPDATE_PROMO_CODE = `mutation ($id: ID!, $input: PromoCodeInput!) {
  updatePromoCode(id: $id, input: $input) { ${PROMO_CODE_FIELDS} }
}`

export const SET_PROMO_CODE_ACTIVE = `mutation ($id: ID!, $isActive: Boolean!) {
  setPromoCodeActive(id: $id, isActive: $isActive) { ${PROMO_CODE_FIELDS} }
}`

export const GUEST_PROMO_CODES = `query ($input: PromoCodesInput!) {
  guestPromoCodes(input: $input) {
    total
    items { id percent amount expiresAt minimumSum maxUses uses isActive }
  }
}`

export const PRICED_CART_FIELDS = `
  items { sizeId } subtotal discount total
  promoCode { code discount problem }
`

export const PRICED_CART = `{ cart { ${PRICED_CART_FIELDS} } }`

export const APPLY_PROMO_CODE = `mutation ($input: ApplyPromoCodeInput!) {
  applyPromoCode(input: $input) { ${PRICED_CART_FIELDS} }
}`

export const REMOVE_PROMO_CODE = `mutation {
  removePromoCode { ${PRICED_CART_FIELDS} }
}`
