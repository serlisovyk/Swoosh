import { jest } from '@jest/globals'

export function mockLeaveShop() {
  const leaveShop = jest.fn<(url: string) => void>()

  jest.unstable_mockModule(
    '@/features/orders/utils/leave-shop/leave-shop.utils',
    () => ({ leaveShop }),
  )

  return leaveShop
}
