export const CENTRAL_SHOP_ID = 'a1f4c2d8-6b3e-4c57-9a10-2f8d5e7b9c41'

export const GARDEN_SHOP_ID = 'c7d2e9b4-1a86-4f3d-b5c0-8e4a6d2f1b93'

export const SHOP_CONTACTS = '{ shopContacts { phone email } }'

export const ADMIN_PICKUP_SHOPS =
  '{ adminPickupShops { id name address openingHours isOpen } }'

export const UPDATE_SHOP_CONTACTS = `mutation ($input: ShopContactsInput!) {
  updateShopContacts(input: $input) { phone email }
}`

export const UPDATE_DELIVERY_PRICES = `mutation ($input: DeliveryPricesInput!) {
  updateDeliveryPrices(input: $input) { courierPrice freeCourierFrom }
}`

export const CREATE_PICKUP_SHOP = `mutation ($input: PickupShopInput!) {
  createPickupShop(input: $input) { id name address openingHours isOpen }
}`

export const UPDATE_PICKUP_SHOP = `mutation ($id: ID!, $input: PickupShopInput!) {
  updatePickupShop(id: $id, input: $input) { id name address openingHours isOpen }
}`

export const SET_PICKUP_SHOP_OPEN = `mutation ($id: ID!, $isOpen: Boolean!) {
  setPickupShopOpen(id: $id, isOpen: $isOpen) { id isOpen }
}`
