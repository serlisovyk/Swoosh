export const PROMO_CODE_FIELDS = `
  id code percent amount expiresAt minimumSum maxUses uses isActive
`

export const CREATE_PROMO_CODE = `mutation ($input: PromoCodeInput!) {
  createPromoCode(input: $input) { ${PROMO_CODE_FIELDS} }
}`
