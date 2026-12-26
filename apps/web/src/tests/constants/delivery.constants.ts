export const DELIVERY = {
  __typename: 'Delivery' as const,
  courierPrice: 1250,
  freeCourierFrom: 20_000,
  shops: [
    {
      __typename: 'PickupShop' as const,
      id: 'harbor',
      name: 'Swoosh Harbor',
      address: '1 Harbor Road',
      openingHours: 'Daily from 9 AM to 8 PM',
    },
  ],
}
