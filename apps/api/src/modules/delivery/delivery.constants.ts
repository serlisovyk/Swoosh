export const DELIVERY_METHOD = {
  PICKUP: 'PICKUP',
  COURIER: 'COURIER',
} as const

export const COURIER_PRICE = 1000

export const FREE_COURIER_FROM = 15_000

export const PICKUP_SHOPS = [
  {
    id: 'central',
    name: 'Swoosh на Центральной',
    address: 'ул. Центральная, 12',
    openingHours: 'Ежедневно с 10:00 до 22:00',
  },
  {
    id: 'garden',
    name: 'Swoosh на Садовой',
    address: 'ул. Садовая, 45',
    openingHours: 'Ежедневно с 11:00 до 21:00',
  },
]
