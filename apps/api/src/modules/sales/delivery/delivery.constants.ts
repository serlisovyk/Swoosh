export const DELIVERY_METHOD = {
  PICKUP: 'PICKUP',
  COURIER: 'COURIER',
} as const

export const COURIER_PRICE = 1000

export const FREE_COURIER_FROM = 15_000

export const PICKUP_SHOPS = [
  {
    id: 'central',
    name: 'Swoosh Central',
    address: '12 Central Street',
    openingHours: 'Daily from 10 AM to 10 PM',
  },
  {
    id: 'garden',
    name: 'Swoosh Garden',
    address: '45 Garden Street',
    openingHours: 'Daily from 11 AM to 9 PM',
  },
]
